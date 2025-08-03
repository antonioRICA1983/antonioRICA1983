using System;
using System.Collections.Generic;
using System.Linq;
using Oxide.Core;
using Oxide.Core.Configuration;
using Oxide.Core.Plugins;
using Oxide.Game.Rust.Cui;
using UnityEngine;
using Network;
using Rust;

namespace Oxide.Plugins
{
    [Info("LUZ Fraterna", "YourName", "1.0.0")]
    [Description("Sistema de evento elétrico temporário com divisores especiais")]
    public class LuzFraterna : RustPlugin
    {
        #region Fields
        private ConfigurationFile config;
        private Dictionary<uint, Timer> oscillationTimers = new Dictionary<uint, Timer>();
        private Dictionary<BasePlayer, Timer> uiTimers = new Dictionary<BasePlayer, Timer>();
        private List<uint> specialSplitters = new List<uint>();
        private List<uint> specialLadders = new List<uint>();
        private List<uint> roadPowerBoxes = new List<uint>();
        private bool eventActive = false;
        private Timer eventTimer;
        
        // IDs dos itens especiais
        private const int SPECIAL_SPLITTER_ID = -2139580305; // Electrical Branch
        private const int SPECIAL_LADDER_ID = 916411076; // Ladder Hatch
        private const int REGULAR_SPLITTER_ID = -2139580305; // Mesmo ID mas tratamento diferente
        #endregion

        #region Configuration
        private class ConfigurationFile
        {
            public bool EventEnabled { get; set; } = false;
            public int EventDurationMinutes { get; set; } = 60;
            public int OscillationIntervalMinutes { get; set; } = 10;
            public int OscillationOffSeconds { get; set; } = 3;
            public int OscillationOnSeconds { get; set; } = 2;
            public int OscillationCycles { get; set; } = 3;
            public string FloatingMessageText { get; set; } = "Sua energia é GATO ⚠️ Corrija para não ter oscilação!";
            public float FloatingMessageDuration { get; set; } = 5f;
            public bool AutoStartEvent { get; set; } = false;
            public List<string> AllowedContainerTypes { get; set; } = new List<string>
            {
                "crate_normal",
                "crate_elite",
                "loot_barrel_1",
                "loot_barrel_2",
                "oil_barrel"
            };
            public int SpecialItemsPerContainer { get; set; } = 3;
        }

        protected override void LoadDefaultConfig()
        {
            config = new ConfigurationFile();
            SaveConfig();
        }

        protected override void LoadConfig()
        {
            base.LoadConfig();
            try
            {
                config = Config.ReadObject<ConfigurationFile>();
                if (config == null) throw new Exception();
            }
            catch
            {
                LoadDefaultConfig();
            }
            SaveConfig();
        }

        protected override void SaveConfig() => Config.WriteObject(config);
        #endregion

        #region Oxide Hooks
        void Init()
        {
            permission.RegisterPermission("luzfraterna.admin", this);
            
            cmd.AddChatCommand("luzfraterna", this, "ChatCommand");
            cmd.AddChatCommand("lf", this, "ChatCommand");
            
            if (config.AutoStartEvent)
            {
                timer.Once(10f, () => StartEvent());
            }
        }

        void OnServerInitialized()
        {
            // Identifica caixas de energia da estrada
            foreach (var entity in BaseNetworkable.serverEntities.OfType<PowerCounter>())
            {
                if (IsRoadPowerBox(entity))
                {
                    roadPowerBoxes.Add(entity.net.ID);
                }
            }
        }

        void Unload()
        {
            // Limpa todos os timers
            foreach (var timer in oscillationTimers.Values)
                timer?.Destroy();
            
            foreach (var timer in uiTimers.Values)
                timer?.Destroy();
            
            eventTimer?.Destroy();
            
            // Remove UIs
            foreach (var player in BasePlayer.activePlayerList)
            {
                CuiHelper.DestroyUi(player, "LuzFraternaUI");
            }
        }

        object CanPickupEntity(BasePlayer player, BaseEntity entity)
        {
            if (!eventActive) return null;
            
            // Impede remoção de divisores especiais durante evento
            if (specialSplitters.Contains(entity.net.ID))
            {
                SendMessage(player, "Não é possível remover divisores especiais durante o evento!");
                return false;
            }
            
            return null;
        }

        object OnEntityTakeDamage(BaseEntity entity, HitInfo info)
        {
            if (!eventActive) return null;
            
            // Protege divisores especiais de dano
            if (specialSplitters.Contains(entity.net.ID))
            {
                return true; // Cancela o dano
            }
            
            return null;
        }

        void OnEntitySpawned(BaseEntity entity)
        {
            if (!eventActive) return;
            
            // Substitui containers por versões com itens especiais
            if (IsTargetContainer(entity))
            {
                timer.Once(1f, () => ReplaceContainerWithSpecialItems(entity));
            }
        }

        object OnEntityGroundMissing(BaseEntity entity)
        {
            // Permite escadas especiais flutuarem durante evento
            if (eventActive && specialLadders.Contains(entity.net.ID))
            {
                return true;
            }
            return null;
        }

        void OnPlayerInput(BasePlayer player, InputState input)
        {
            if (!eventActive || input.WasJustPressed(BUTTON.USE)) return;
            
            // Verifica se está olhando para divisor comum em poste
            RaycastHit hit;
            if (Physics.Raycast(player.eyes.HeadRay(), out hit, 5f))
            {
                var entity = hit.GetEntity();
                if (entity != null && IsElectricalSplitter(entity) && !IsSpecialSplitter(entity) && IsOnPole(entity))
                {
                    ShowFloatingMessage(player);
                }
            }
        }
        #endregion

        #region Chat Commands
        void ChatCommand(BasePlayer player, string command, string[] args)
        {
            if (!permission.UserHasPermission(player.UserIDString, "luzfraterna.admin"))
            {
                SendMessage(player, "Você não tem permissão para usar este comando!");
                return;
            }

            if (args.Length == 0)
            {
                SendMessage(player, "Comandos disponíveis:");
                SendMessage(player, "/lf start - Inicia o evento");
                SendMessage(player, "/lf stop - Para o evento");
                SendMessage(player, "/lf status - Mostra status do evento");
                SendMessage(player, "/lf config - Mostra configurações");
                SendMessage(player, "/lf reload - Recarrega configurações");
                return;
            }

            switch (args[0].ToLower())
            {
                case "start":
                    StartEvent();
                    SendMessage(player, "Evento LUZ Fraterna iniciado!");
                    break;
                    
                case "stop":
                    StopEvent();
                    SendMessage(player, "Evento LUZ Fraterna parado!");
                    break;
                    
                case "status":
                    string status = eventActive ? "ATIVO" : "INATIVO";
                    SendMessage(player, $"Status do evento: {status}");
                    if (eventActive)
                    {
                        SendMessage(player, $"Divisores especiais: {specialSplitters.Count}");
                        SendMessage(player, $"Escadas especiais: {specialLadders.Count}");
                    }
                    break;
                    
                case "config":
                    SendMessage(player, $"Duração do evento: {config.EventDurationMinutes} minutos");
                    SendMessage(player, $"Intervalo de oscilação: {config.OscillationIntervalMinutes} minutos");
                    SendMessage(player, $"Ciclos de oscilação: {config.OscillationCycles}");
                    break;
                    
                case "reload":
                    LoadConfig();
                    SendMessage(player, "Configurações recarregadas!");
                    break;
                    
                default:
                    SendMessage(player, "Comando inválido! Use /lf para ver comandos disponíveis.");
                    break;
            }
        }
        #endregion

        #region Event Management
        void StartEvent()
        {
            if (eventActive)
            {
                PrintWarning("Evento já está ativo!");
                return;
            }

            eventActive = true;
            
            // Timer para duração do evento
            eventTimer = timer.Once(config.EventDurationMinutes * 60f, () => StopEvent());
            
            // Announce evento
            foreach (var player in BasePlayer.activePlayerList)
            {
                SendMessage(player, "🔌 EVENTO LUZ FRATERNA INICIADO! 🔌");
                SendMessage(player, "Use apenas divisores especiais para energia estável!");
            }
            
            // Spawna itens especiais em containers
            SpawnSpecialItemsInContainers();
            
            // Inicia sistema de oscilação para divisores comuns
            StartOscillationSystem();
            
            PrintWarning("Evento LUZ Fraterna iniciado!");
        }

        void StopEvent()
        {
            if (!eventActive) return;
            
            eventActive = false;
            eventTimer?.Destroy();
            
            // Para todas as oscilações
            foreach (var timer in oscillationTimers.Values)
                timer?.Destroy();
            oscillationTimers.Clear();
            
            // Remove escadas especiais
            RemoveSpecialLadders();
            
            // Remove UIs
            foreach (var player in BasePlayer.activePlayerList)
            {
                CuiHelper.DestroyUi(player, "LuzFraternaUI");
                SendMessage(player, "🔌 EVENTO LUZ FRATERNA FINALIZADO! 🔌");
            }
            
            // Limpa listas
            specialSplitters.Clear();
            specialLadders.Clear();
            
            PrintWarning("Evento LUZ Fraterna finalizado!");
        }
        #endregion

        #region Oscillation System
        void StartOscillationSystem()
        {
            // Procura por todos os divisores elétricos no mapa
            foreach (var entity in BaseNetworkable.serverEntities.OfType<ElectricalBranch>())
            {
                if (!IsSpecialSplitter(entity))
                {
                    StartOscillationForEntity(entity);
                }
            }
        }

        void StartOscillationForEntity(BaseEntity entity)
        {
            if (oscillationTimers.ContainsKey(entity.net.ID)) return;
            
            var oscillationTimer = timer.Repeat(config.OscillationIntervalMinutes * 60f, 0, () =>
            {
                if (entity == null || entity.IsDestroyed) return;
                
                StartOscillationCycles(entity);
            });
            
            oscillationTimers[entity.net.ID] = oscillationTimer;
        }

        void StartOscillationCycles(BaseEntity entity)
        {
            if (entity == null || entity.IsDestroyed) return;
            
            var ioEntity = entity as IOEntity;
            if (ioEntity == null) return;
            
            int cyclesRemaining = config.OscillationCycles;
            
            var cycleTimer = timer.Repeat(config.OscillationOffSeconds + config.OscillationOnSeconds, cyclesRemaining, () =>
            {
                if (entity == null || entity.IsDestroyed) return;
                
                // Desliga por X segundos
                ioEntity.SetFlag(BaseEntity.Flags.Off, true);
                ioEntity.SendNetworkUpdate();
                
                timer.Once(config.OscillationOffSeconds, () =>
                {
                    if (entity == null || entity.IsDestroyed) return;
                    
                    // Liga por Y segundos
                    ioEntity.SetFlag(BaseEntity.Flags.Off, false);
                    ioEntity.SendNetworkUpdate();
                });
            });
        }
        #endregion

        #region Special Items Management
        void SpawnSpecialItemsInContainers()
        {
            foreach (var container in BaseNetworkable.serverEntities.OfType<LootContainer>())
            {
                if (IsTargetContainer(container))
                {
                    ReplaceContainerWithSpecialItems(container);
                }
            }
        }

        void ReplaceContainerWithSpecialItems(BaseEntity container)
        {
            if (container == null || container.IsDestroyed) return;
            
            var position = container.transform.position;
            var rotation = container.transform.rotation;
            var containerType = container.ShortPrefabName;
            
            // Destrói container existente
            container.Kill();
            
            // Cria novo container
            var newContainer = GameManager.server.CreateEntity(container.PrefabName, position, rotation) as LootContainer;
            if (newContainer == null) return;
            
            newContainer.Spawn();
            
            // Adiciona itens especiais
            AddSpecialItemsToContainer(newContainer);
        }

        void AddSpecialItemsToContainer(LootContainer container)
        {
            if (container?.inventory == null) return;
            
            container.inventory.Clear();
            
            // Adiciona divisores especiais
            var splitterItem = ItemManager.CreateByItemID(SPECIAL_SPLITTER_ID, config.SpecialItemsPerContainer);
            if (splitterItem != null)
            {
                splitterItem.name = "Divisor Especial LUZ Fraterna";
                container.inventory.Insert(splitterItem);
            }
            
            // Adiciona escadas especiais
            var ladderItem = ItemManager.CreateByItemID(SPECIAL_LADDER_ID, 2);
            if (ladderItem != null)
            {
                ladderItem.name = "Escada Especial LUZ Fraterna";
                container.inventory.Insert(ladderItem);
            }
            
            container.inventory.MarkDirty();
        }

        void RemoveSpecialLadders()
        {
            foreach (var ladderId in specialLadders.ToList())
            {
                var ladder = BaseNetworkable.serverEntities.Find(ladderId);
                if (ladder != null && !ladder.IsDestroyed)
                {
                    ladder.Kill();
                }
            }
            specialLadders.Clear();
        }
        #endregion

        #region UI System
        void ShowFloatingMessage(BasePlayer player)
        {
            if (uiTimers.ContainsKey(player))
            {
                uiTimers[player]?.Destroy();
            }
            
            CuiHelper.DestroyUi(player, "LuzFraternaUI");
            
            var elements = new CuiElementContainer();
            
            elements.Add(new CuiPanel
            {
                Image = { Color = "1 0 0 0.8" },
                RectTransform = { AnchorMin = "0.3 0.8", AnchorMax = "0.7 0.9" },
                CursorEnabled = false
            }, "Overlay", "LuzFraternaUI");
            
            elements.Add(new CuiLabel
            {
                Text = {
                    Text = config.FloatingMessageText,
                    FontSize = 16,
                    Align = TextAnchor.MiddleCenter,
                    Color = "1 1 1 1"
                },
                RectTransform = { AnchorMin = "0 0", AnchorMax = "1 1" }
            }, "LuzFraternaUI");
            
            CuiHelper.AddUi(player, elements);
            
            // Timer para remover UI
            uiTimers[player] = timer.Once(config.FloatingMessageDuration, () =>
            {
                CuiHelper.DestroyUi(player, "LuzFraternaUI");
                uiTimers.Remove(player);
            });
        }
        #endregion

        #region Helper Methods
        bool IsTargetContainer(BaseEntity entity)
        {
            if (entity == null) return false;
            return config.AllowedContainerTypes.Contains(entity.ShortPrefabName);
        }

        bool IsElectricalSplitter(BaseEntity entity)
        {
            return entity is ElectricalBranch;
        }

        bool IsSpecialSplitter(BaseEntity entity)
        {
            return specialSplitters.Contains(entity.net.ID);
        }

        bool IsOnPole(BaseEntity entity)
        {
            // Verifica se está próximo a um poste elétrico
            var nearbyEntities = Physics.OverlapSphere(entity.transform.position, 2f);
            foreach (var collider in nearbyEntities)
            {
                var nearbyEntity = collider.GetComponentInParent<BaseEntity>();
                if (nearbyEntity != null && nearbyEntity.ShortPrefabName.Contains("powerline"))
                {
                    return true;
                }
            }
            return false;
        }

        bool IsRoadPowerBox(BaseEntity entity)
        {
            // Identifica caixas de energia da estrada por posição ou nome
            return entity.ShortPrefabName.Contains("power") && entity.ShortPrefabName.Contains("road");
        }

        void SendMessage(BasePlayer player, string message)
        {
            player.ChatMessage($"<color=#00ff00>[LUZ Fraterna]</color> {message}");
        }
        #endregion
    }
}