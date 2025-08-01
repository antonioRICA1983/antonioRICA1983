# Configuração ESP32-CYD para Arduino IDE

## 1. Configuração da TFT_eSPI para ESP32-CYD

### Arquivo: User_Setup.h (biblioteca TFT_eSPI)

```cpp
// ESP32-CYD (ESP32-2432S028R) Configuration
#define USER_SETUP_ID 206

#define ST7789_DRIVER      // Full configuration option, define additional parameters below for this display

#define TFT_WIDTH  240
#define TFT_HEIGHT 320

// For ESP32 Dev board (only tested with GC9A01 display)
// The hardware SPI can be mapped to any pins

#define TFT_MOSI 13 // In some display driver board, it might be written as "SDA" and so on.
#define TFT_SCLK 14
#define TFT_CS   15  // Chip select control pin
#define TFT_DC   2  // Data Command control pin
#define TFT_RST  12  // Reset pin (could connect to Arduino RESET pin)
#define TFT_BL   21  // LED back-light

#define LOAD_GLCD   // Font 1. Original Adafruit 8 pixel font needs ~1820 bytes in FLASH
#define LOAD_FONT2  // Font 2. Small 16 pixel high font, needs ~3534 bytes in FLASH, 96 characters
#define LOAD_FONT4  // Font 4. Medium 26 pixel high font, needs ~5848 bytes in FLASH, 96 characters
#define LOAD_FONT6  // Font 6. Large 48 pixel high font, needs ~2666 bytes in FLASH, only characters 1234567890:-.apm
#define LOAD_FONT7  // Font 7. 7 segment 48 pixel high font, needs ~2438 bytes in FLASH, only characters 1234567890:-.
#define LOAD_FONT8  // Font 8. Large 75 pixel high font needs ~3256 bytes in FLASH, only characters 1234567890:-.
#define LOAD_GFXFF  // FreeFonts. Include access to the 48 Fonts

#define SMOOTH_FONT

#define SPI_FREQUENCY  55000000
#define SPI_READ_FREQUENCY  20000000
#define SPI_TOUCH_FREQUENCY  2500000

// Touch screen setup
#define TOUCH_CS 33     // Chip select pin (T_CS) of touch screen
```

## 2. Configuração de Rede

### No código ESP32 (esp32_firmware.ino), altere:

```cpp
// Network configuration
const char* ssid = "SEU_WIFI_SSID";           // Substitua pelo seu Wi-Fi
const char* password = "SUA_SENHA_WIFI";       // Substitua pela sua senha
const char* websocket_server = "192.168.1.100"; // IP do servidor (substitua)
```

## 3. Bibliotecas Necessárias

### Instale via Arduino IDE > Gerenciador de Bibliotecas:

```
- TFT_eSPI by Bodmer
- AccelStepper by Mike McCauley  
- ESP32Servo by Kevin Harrington
- ArduinoJson by Benoit Blanchon
- WebSocketsClient by Markus Sattler
```

## 4. Configuração das Placas

### Arduino IDE > Ferramentas > Placa:
- Selecione: **ESP32 Dev Module**

### Configurações da Placa:
```
Board: ESP32 Dev Module
Upload Speed: 921600
CPU Frequency: 240MHz
Flash Frequency: 80MHz
Flash Mode: QIO
Flash Size: 4MB
Partition Scheme: Default 4MB with spiffs
```

## 5. Pinout ESP32-CYD

### Pinos Disponíveis para Motores:
```
GPIO 0  - Boot button (avoid)
GPIO 1  - TX (avoid) 
GPIO 2  - USADO: Motor Step
GPIO 3  - RX (avoid)
GPIO 4  - USADO: Motor Direction
GPIO 5  - USADO: Motor Enable
GPIO 12 - Display Reset
GPIO 13 - Display MOSI
GPIO 14 - Display SCLK
GPIO 15 - USADO: Servo PWM
GPIO 16 - Disponível
GPIO 17 - Disponível
GPIO 18 - Disponível
GPIO 19 - Disponível
GPIO 21 - Display Backlight
GPIO 22 - Disponível
GPIO 23 - Disponível
GPIO 25 - Disponível
GPIO 26 - Disponível
GPIO 27 - Disponível
GPIO 32 - Disponível
GPIO 33 - Touch CS
```

## 6. Teste de Hardware

### Código de Teste Básico:

```cpp
#include <TFT_eSPI.h>

TFT_eSPI tft = TFT_eSPI();

void setup() {
  Serial.begin(115200);
  
  tft.init();
  tft.setRotation(1);
  tft.fillScreen(TFT_BLACK);
  tft.setTextColor(TFT_WHITE, TFT_BLACK);
  tft.setTextSize(2);
  tft.drawCentreString("ESP32-CYD", 160, 100, 2);
  tft.drawCentreString("TESTE OK!", 160, 140, 2);
  
  Serial.println("Display inicializado!");
}

void loop() {
  uint16_t x, y;
  if (tft.getTouch(&x, &y)) {
    Serial.printf("Touch: X=%d, Y=%d\n", x, y);
    tft.fillCircle(x, y, 5, TFT_RED);
    delay(100);
  }
}
```

## 7. Solução de Problemas

### Display não funciona:
- Verifique configuração TFT_eSPI
- Confirme pinos no User_Setup.h
- Teste código básico primeiro

### Touch não responde:
- Verifique pino TOUCH_CS (33)
- Calibre touch se necessário
- Teste com código de exemplo

### WiFi não conecta:
- Verifique SSID/senha
- Confirme alcance do sinal
- Use Serial Monitor para debug

### Motor não se move:
- Verifique alimentação TB6600
- Confirme conexões dos pinos
- Teste com código simples AccelStepper

## 8. Upload do Firmware

### Passos:
1. **Conecte ESP32-CYD** via USB
2. **Selecione porta** correta
3. **Compile e upload** o firmware
4. **Abra Serial Monitor** (115200 baud)
5. **Verifique inicialização**

### Serial Monitor deve mostrar:
```
ESP32-CYD Wire Cutting Machine initialized!
WiFi Connected
WebSocket Connected to: ws://192.168.1.100:8001/ws/esp32
```

## 9. Configuração Final

### Após upload bem-sucedido:
1. **Configure rede** no código
2. **Ajuste IP do servidor**
3. **Teste comunicação** com interface web
4. **Calibre motores** conforme necessário
5. **Execute testes** de movimento

---

Esta configuração garante funcionamento completo do ESP32-CYD com sua máquina de corte de fios!