/*
 * ESP32-CYD Wire Cutting Machine Controller
 * Hardware: ESP32-2432S028R (ESP32-CYD)
 * Display: 2.8" TFT 320x240 with capacitive touch
 * Driver: TB6600 for stepper motor
 * Servo: 13kg servo motor for cutting mechanism
 * 
 * Pin Configuration:
 * - Stepper Motor (TB6600):
 *   - Step: GPIO 2
 *   - Direction: GPIO 4
 *   - Enable: GPIO 5
 * - Servo Motor:
 *   - PWM: GPIO 15
 * - Display & Touch (built-in on CYD)
 *   - Uses SPI interface
 */

#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <TFT_eSPI.h>
#include <AccelStepper.h>
#include <ESP32Servo.h>
#include <Preferences.h>

// Display
TFT_eSPI tft = TFT_eSPI();

// Stepper Motor (TB6600)
#define STEP_PIN 2
#define DIR_PIN 4
#define ENABLE_PIN 5
AccelStepper stepper(AccelStepper::DRIVER, STEP_PIN, DIR_PIN);

// Servo Motor
#define SERVO_PIN 15
Servo cuttingServo;

// Touch
#define TOUCH_THRESHOLD 50

// Preferences for storing settings
Preferences preferences;

// Network
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* websocket_server = "192.168.1.100";  // Replace with your server IP
const int websocket_port = 8001;

// WebSocket
WebSocketsClient webSocket;

// Machine Configuration
struct MachineConfig {
  float stepsPerMm = 80.0;
  int servoCutAngle = 90;
  int servoReleaseAngle = 0;
  int maxSpeed = 1000;
  int acceleration = 500;
} config;

// Machine State
struct MachineState {
  bool isConnected = false;
  bool isBusy = false;
  float currentPositionMm = 0.0;
  String currentJobId = "";
  bool isHomed = false;
} machineState;

// Menu System
enum MenuState {
  MENU_MAIN,
  MENU_MANUAL,
  MENU_CALIBRATION,
  MENU_SETTINGS,
  MENU_STATUS,
  MENU_OPERATION
};

MenuState currentMenu = MENU_MAIN;
int selectedMenuItem = 0;
bool needRedraw = true;

// Colors
#define COLOR_BG        0x0000
#define COLOR_TEXT      0xFFFF
#define COLOR_PRIMARY   0x07FF
#define COLOR_SUCCESS   0x07E0
#define COLOR_WARNING   0xFFE0
#define COLOR_DANGER    0xF800
#define COLOR_DISABLED  0x8410

void setup() {
  Serial.begin(115200);
  
  // Initialize display
  tft.init();
  tft.setRotation(1);  // Landscape
  tft.fillScreen(COLOR_BG);
  
  // Show startup screen
  showStartupScreen();
  
  // Initialize preferences
  preferences.begin("wire_cutter", false);
  loadConfig();
  
  // Initialize stepper motor
  stepper.setEnablePin(ENABLE_PIN);
  stepper.setPinsInverted(false, false, true);
  stepper.setMaxSpeed(config.maxSpeed);
  stepper.setAcceleration(config.acceleration);
  stepper.enableOutputs();
  
  // Initialize servo
  cuttingServo.attach(SERVO_PIN);
  cuttingServo.write(config.servoReleaseAngle);
  
  // Connect to WiFi
  connectToWiFi();
  
  // Initialize WebSocket
  webSocket.begin(websocket_server, websocket_port, "/ws/esp32");
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(5000);
  
  // Show main menu
  currentMenu = MENU_MAIN;
  needRedraw = true;
  
  Serial.println("ESP32-CYD Wire Cutting Machine initialized!");
}

void loop() {
  webSocket.loop();
  handleTouch();
  updateMotor();
  
  if (needRedraw) {
    drawCurrentMenu();
    needRedraw = false;
  }
  
  // Send status update every 2 seconds
  static unsigned long lastStatusUpdate = 0;
  if (millis() - lastStatusUpdate > 2000) {
    sendStatusUpdate();
    lastStatusUpdate = millis();
  }
  
  delay(50);
}

void showStartupScreen() {
  tft.fillScreen(COLOR_BG);
  tft.setTextColor(COLOR_PRIMARY, COLOR_BG);
  tft.setTextSize(3);
  tft.drawCentreString("Wire Cutter", 160, 50, 2);
  
  tft.setTextColor(COLOR_TEXT, COLOR_BG);
  tft.setTextSize(2);
  tft.drawCentreString("ESP32-CYD", 160, 100, 2);
  tft.drawCentreString("v1.0.0", 160, 130, 2);
  
  tft.setTextSize(1);
  tft.drawCentreString("Initializing...", 160, 180, 2);
  
  delay(2000);
}

void connectToWiFi() {
  tft.fillScreen(COLOR_BG);
  tft.setTextColor(COLOR_TEXT, COLOR_BG);
  tft.setTextSize(2);
  tft.drawCentreString("Connecting WiFi", 160, 100, 2);
  
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    tft.drawCentreString(".", 160 + (attempts % 10) * 10, 140, 2);
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    tft.fillScreen(COLOR_BG);
    tft.setTextColor(COLOR_SUCCESS, COLOR_BG);
    tft.drawCentreString("WiFi Connected", 160, 100, 2);
    tft.setTextColor(COLOR_TEXT, COLOR_BG);
    tft.setTextSize(1);
    tft.drawCentreString(WiFi.localIP().toString(), 160, 130, 2);
    delay(2000);
  } else {
    tft.fillScreen(COLOR_BG);
    tft.setTextColor(COLOR_DANGER, COLOR_BG);
    tft.drawCentreString("WiFi Failed", 160, 100, 2);
    delay(2000);
  }
}

void loadConfig() {
  config.stepsPerMm = preferences.getFloat("stepsPerMm", 80.0);
  config.servoCutAngle = preferences.getInt("cutAngle", 90);
  config.servoReleaseAngle = preferences.getInt("releaseAngle", 0);
  config.maxSpeed = preferences.getInt("maxSpeed", 1000);
  config.acceleration = preferences.getInt("acceleration", 500);
}

void saveConfig() {
  preferences.putFloat("stepsPerMm", config.stepsPerMm);
  preferences.putInt("cutAngle", config.servoCutAngle);
  preferences.putInt("releaseAngle", config.servoReleaseAngle);
  preferences.putInt("maxSpeed", config.maxSpeed);
  preferences.putInt("acceleration", config.acceleration);
}

void handleTouch() {
  uint16_t x, y;
  if (tft.getTouch(&x, &y)) {
    handleMenuTouch(x, y);
    delay(200);  // Debounce
  }
}

void handleMenuTouch(uint16_t x, uint16_t y) {
  switch (currentMenu) {
    case MENU_MAIN:
      handleMainMenuTouch(x, y);
      break;
    case MENU_MANUAL:
      handleManualMenuTouch(x, y);
      break;
    case MENU_CALIBRATION:
      handleCalibrationMenuTouch(x, y);
      break;
    case MENU_SETTINGS:
      handleSettingsMenuTouch(x, y);
      break;
    case MENU_STATUS:
      handleStatusMenuTouch(x, y);
      break;
    case MENU_OPERATION:
      handleOperationMenuTouch(x, y);
      break;
  }
}

void drawCurrentMenu() {
  tft.fillScreen(COLOR_BG);
  
  switch (currentMenu) {
    case MENU_MAIN:
      drawMainMenu();
      break;
    case MENU_MANUAL:
      drawManualMenu();
      break;
    case MENU_CALIBRATION:
      drawCalibrationMenu();
      break;
    case MENU_SETTINGS:
      drawSettingsMenu();
      break;
    case MENU_STATUS:
      drawStatusMenu();
      break;
    case MENU_OPERATION:
      drawOperationMenu();
      break;
  }
}

void drawMainMenu() {
  // Header
  tft.setTextColor(COLOR_PRIMARY, COLOR_BG);
  tft.setTextSize(2);
  tft.drawCentreString("WIRE CUTTER", 160, 10, 2);
  
  // Status indicator
  uint16_t statusColor = machineState.isConnected ? COLOR_SUCCESS : COLOR_DANGER;
  tft.fillCircle(300, 20, 8, statusColor);
  
  // Menu buttons
  drawButton(20, 50, 120, 40, "MANUAL", COLOR_PRIMARY);
  drawButton(180, 50, 120, 40, "OPERATION", COLOR_SUCCESS);
  
  drawButton(20, 110, 120, 40, "CALIBRATION", COLOR_WARNING);
  drawButton(180, 110, 120, 40, "SETTINGS", COLOR_TEXT);
  
  drawButton(20, 170, 120, 40, "STATUS", COLOR_TEXT);
  drawButton(180, 170, 120, 40, "HOME", COLOR_DANGER);
  
  // Current position
  tft.setTextColor(COLOR_TEXT, COLOR_BG);
  tft.setTextSize(1);
  tft.drawString("Position: " + String(machineState.currentPositionMm, 1) + "mm", 20, 220, 2);
}

void drawButton(int x, int y, int w, int h, String text, uint16_t color) {
  tft.drawRect(x, y, w, h, color);
  tft.setTextColor(color, COLOR_BG);
  tft.setTextSize(1);
  tft.drawCentreString(text, x + w/2, y + h/2 - 8, 2);
}

void handleMainMenuTouch(uint16_t x, uint16_t y) {
  if (y >= 50 && y <= 90) {
    if (x >= 20 && x <= 140) {
      currentMenu = MENU_MANUAL;
      needRedraw = true;
    } else if (x >= 180 && x <= 300) {
      currentMenu = MENU_OPERATION;
      needRedraw = true;
    }
  } else if (y >= 110 && y <= 150) {
    if (x >= 20 && x <= 140) {
      currentMenu = MENU_CALIBRATION;
      needRedraw = true;
    } else if (x >= 180 && x <= 300) {
      currentMenu = MENU_SETTINGS;
      needRedraw = true;
    }
  } else if (y >= 170 && y <= 210) {
    if (x >= 20 && x <= 140) {
      currentMenu = MENU_STATUS;
      needRedraw = true;
    } else if (x >= 180 && x <= 300) {
      executeHome();
    }
  }
}

void drawManualMenu() {
  // Header
  tft.setTextColor(COLOR_PRIMARY, COLOR_BG);
  tft.setTextSize(2);
  tft.drawCentreString("MANUAL CONTROL", 160, 10, 2);
  
  // Movement controls
  drawButton(130, 50, 60, 40, "UP", COLOR_PRIMARY);
  drawButton(50, 90, 60, 40, "LEFT", COLOR_PRIMARY);
  drawButton(210, 90, 60, 40, "RIGHT", COLOR_PRIMARY);
  drawButton(130, 130, 60, 40, "DOWN", COLOR_PRIMARY);
  
  // Distance selector
  tft.setTextColor(COLOR_TEXT, COLOR_BG);
  tft.setTextSize(1);
  tft.drawString("Move: 10mm", 20, 180, 2);
  
  // Cut and back buttons
  drawButton(20, 200, 80, 30, "CUT", COLOR_DANGER);
  drawButton(220, 200, 80, 30, "BACK", COLOR_TEXT);
}

void handleManualMenuTouch(uint16_t x, uint16_t y) {
  if (y >= 50 && y <= 90 && x >= 130 && x <= 190) {
    moveMotor(10.0);  // UP
  } else if (y >= 90 && y <= 130) {
    if (x >= 50 && x <= 110) {
      moveMotor(-10.0);  // LEFT
    } else if (x >= 210 && x <= 270) {
      moveMotor(10.0);   // RIGHT
    }
  } else if (y >= 130 && y <= 170 && x >= 130 && x <= 190) {
    moveMotor(-10.0);  // DOWN
  } else if (y >= 200 && y <= 230) {
    if (x >= 20 && x <= 100) {
      executeCut();
    } else if (x >= 220 && x <= 300) {
      currentMenu = MENU_MAIN;
      needRedraw = true;
    }
  }
}

void drawCalibrationMenu() {
  tft.setTextColor(COLOR_PRIMARY, COLOR_BG);
  tft.setTextSize(2);
  tft.drawCentreString("CALIBRATION", 160, 10, 2);
  
  tft.setTextColor(COLOR_TEXT, COLOR_BG);
  tft.setTextSize(1);
  tft.drawString("Steps/mm: " + String(config.stepsPerMm, 1), 20, 60, 2);
  
  drawButton(20, 90, 60, 30, "- 0.1", COLOR_WARNING);
  drawButton(100, 90, 60, 30, "- 1.0", COLOR_WARNING);
  drawButton(180, 90, 60, 30, "+ 1.0", COLOR_WARNING);
  drawButton(260, 90, 60, 30, "+ 0.1", COLOR_WARNING);
  
  drawButton(20, 140, 120, 40, "TEST 100mm", COLOR_SUCCESS);
  drawButton(180, 140, 120, 40, "SAVE", COLOR_PRIMARY);
  
  drawButton(220, 200, 80, 30, "BACK", COLOR_TEXT);
}

void handleCalibrationMenuTouch(uint16_t x, uint16_t y) {
  if (y >= 90 && y <= 120) {
    if (x >= 20 && x <= 80) {
      config.stepsPerMm -= 0.1;
      needRedraw = true;
    } else if (x >= 100 && x <= 160) {
      config.stepsPerMm -= 1.0;
      needRedraw = true;
    } else if (x >= 180 && x <= 240) {
      config.stepsPerMm += 1.0;
      needRedraw = true;
    } else if (x >= 260 && x <= 320) {
      config.stepsPerMm += 0.1;
      needRedraw = true;
    }
  } else if (y >= 140 && y <= 180) {
    if (x >= 20 && x <= 140) {
      testMove(100.0);
    } else if (x >= 180 && x <= 300) {
      saveConfig();
      showMessage("Settings Saved!", COLOR_SUCCESS);
    }
  } else if (y >= 200 && y <= 230 && x >= 220 && x <= 300) {
    currentMenu = MENU_MAIN;
    needRedraw = true;
  }
}

void drawSettingsMenu() {
  tft.setTextColor(COLOR_PRIMARY, COLOR_BG);
  tft.setTextSize(2);
  tft.drawCentreString("SETTINGS", 160, 10, 2);
  
  tft.setTextColor(COLOR_TEXT, COLOR_BG);
  tft.setTextSize(1);
  tft.drawString("Max Speed: " + String(config.maxSpeed), 20, 50, 2);
  tft.drawString("Acceleration: " + String(config.acceleration), 20, 80, 2);
  tft.drawString("Cut Angle: " + String(config.servoCutAngle), 20, 110, 2);
  tft.drawString("Release Angle: " + String(config.servoReleaseAngle), 20, 140, 2);
  
  drawButton(180, 170, 120, 40, "RESET", COLOR_DANGER);
  drawButton(220, 200, 80, 30, "BACK", COLOR_TEXT);
}

void handleSettingsMenuTouch(uint16_t x, uint16_t y) {
  if (y >= 170 && y <= 210 && x >= 180 && x <= 300) {
    // Reset to defaults
    config.stepsPerMm = 80.0;
    config.maxSpeed = 1000;
    config.acceleration = 500;
    config.servoCutAngle = 90;
    config.servoReleaseAngle = 0;
    saveConfig();
    showMessage("Reset Complete!", COLOR_SUCCESS);
    needRedraw = true;
  } else if (y >= 200 && y <= 230 && x >= 220 && x <= 300) {
    currentMenu = MENU_MAIN;
    needRedraw = true;
  }
}

void drawStatusMenu() {
  tft.setTextColor(COLOR_PRIMARY, COLOR_BG);
  tft.setTextSize(2);
  tft.drawCentreString("STATUS", 160, 10, 2);
  
  tft.setTextColor(COLOR_TEXT, COLOR_BG);
  tft.setTextSize(1);
  tft.drawString("WiFi: " + String(WiFi.status() == WL_CONNECTED ? "Connected" : "Disconnected"), 20, 50, 2);
  tft.drawString("Server: " + String(machineState.isConnected ? "Connected" : "Disconnected"), 20, 70, 2);
  tft.drawString("Position: " + String(machineState.currentPositionMm, 1) + "mm", 20, 90, 2);
  tft.drawString("Status: " + String(machineState.isBusy ? "Busy" : "Ready"), 20, 110, 2);
  tft.drawString("Homed: " + String(machineState.isHomed ? "Yes" : "No"), 20, 130, 2);
  tft.drawString("Job: " + machineState.currentJobId, 20, 150, 2);
  
  drawButton(220, 200, 80, 30, "BACK", COLOR_TEXT);
}

void handleStatusMenuTouch(uint16_t x, uint16_t y) {
  if (y >= 200 && y <= 230 && x >= 220 && x <= 300) {
    currentMenu = MENU_MAIN;
    needRedraw = true;
  }
}

void drawOperationMenu() {
  tft.setTextColor(COLOR_PRIMARY, COLOR_BG);
  tft.setTextSize(2);
  tft.drawCentreString("OPERATION", 160, 10, 2);
  
  if (machineState.isBusy) {
    tft.setTextColor(COLOR_WARNING, COLOR_BG);
    tft.drawCentreString("PROCESSING...", 160, 80, 2);
    
    drawButton(100, 140, 120, 40, "STOP", COLOR_DANGER);
  } else {
    tft.setTextColor(COLOR_TEXT, COLOR_BG);
    tft.setTextSize(1);
    tft.drawCentreString("Ready for operations", 160, 80, 2);
    tft.drawCentreString("Waiting for jobs...", 160, 100, 2);
  }
  
  drawButton(220, 200, 80, 30, "BACK", COLOR_TEXT);
}

void handleOperationMenuTouch(uint16_t x, uint16_t y) {
  if (y >= 140 && y <= 180 && x >= 100 && x <= 220 && machineState.isBusy) {
    executeStop();
  } else if (y >= 200 && y <= 230 && x >= 220 && x <= 300) {
    currentMenu = MENU_MAIN;
    needRedraw = true;
  }
}

void moveMotor(float distanceMm) {
  if (machineState.isBusy) return;
  
  machineState.isBusy = true;
  long steps = distanceMm * config.stepsPerMm;
  stepper.move(steps);
  
  showMessage("Moving " + String(distanceMm, 1) + "mm", COLOR_PRIMARY);
}

void updateMotor() {
  if (stepper.isRunning()) {
    stepper.run();
  } else if (machineState.isBusy && !stepper.isRunning()) {
    machineState.isBusy = false;
    machineState.currentPositionMm = stepper.currentPosition() / config.stepsPerMm;
    needRedraw = true;
  }
}

void executeCut() {
  if (machineState.isBusy) return;
  
  machineState.isBusy = true;
  showMessage("Cutting...", COLOR_DANGER);
  
  // Move servo to cut position
  cuttingServo.write(config.servoCutAngle);
  delay(500);
  
  // Return to release position
  cuttingServo.write(config.servoReleaseAngle);
  delay(500);
  
  machineState.isBusy = false;
  showMessage("Cut Complete!", COLOR_SUCCESS);
}

void executeHome() {
  if (machineState.isBusy) return;
  
  machineState.isBusy = true;
  showMessage("Homing...", COLOR_WARNING);
  
  stepper.moveTo(0);
  while (stepper.isRunning()) {
    stepper.run();
  }
  
  machineState.currentPositionMm = 0.0;
  machineState.isHomed = true;
  machineState.isBusy = false;
  
  showMessage("Home Complete!", COLOR_SUCCESS);
  needRedraw = true;
}

void executeStop() {
  stepper.stop();
  machineState.isBusy = false;
  showMessage("Stopped!", COLOR_DANGER);
  needRedraw = true;
}

void testMove(float distanceMm) {
  if (machineState.isBusy) return;
  
  machineState.isBusy = true;
  showMessage("Test Move: " + String(distanceMm, 1) + "mm", COLOR_WARNING);
  
  long steps = distanceMm * config.stepsPerMm;
  stepper.move(steps);
}

void showMessage(String message, uint16_t color) {
  tft.fillRect(0, 0, 320, 30, COLOR_BG);
  tft.setTextColor(color, COLOR_BG);
  tft.setTextSize(1);
  tft.drawCentreString(message, 160, 15, 2);
}

void webSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      machineState.isConnected = false;
      Serial.println("WebSocket Disconnected");
      break;
      
    case WStype_CONNECTED:
      machineState.isConnected = true;
      Serial.printf("WebSocket Connected to: %s\n", payload);
      sendStatusUpdate();
      break;
      
    case WStype_TEXT:
      handleWebSocketMessage((char*)payload);
      break;
      
    default:
      break;
  }
}

void handleWebSocketMessage(String message) {
  DynamicJsonDocument doc(1024);
  deserializeJson(doc, message);
  
  String type = doc["type"];
  
  if (type == "command") {
    String command = doc["command"];
    
    if (command == "cut") {
      float length = doc["parameters"]["length_mm"];
      executeAutoCut(length);
    } else if (command == "move") {
      float distance = doc["parameters"]["distance_mm"];
      moveMotor(distance);
    } else if (command == "home") {
      executeHome();
    } else if (command == "stop") {
      executeStop();
    } else if (command == "servo_test") {
      executeCut();
    } else if (command == "jog_start") {
      String direction = doc["parameters"]["direction"];
      startJog(direction);
    } else if (command == "jog_stop") {
      stopJog();
    }
  } else if (type == "calibrate") {
    config.stepsPerMm = doc["steps_per_mm"];
    stepper.setMaxSpeed(config.maxSpeed);
    stepper.setAcceleration(config.acceleration);
  } else if (type == "new_job") {
    JsonObject job = doc["job"];
    executeJob(job);
  }
}

void executeAutoCut(float lengthMm) {
  if (machineState.isBusy) return;
  
  machineState.isBusy = true;
  
  // Move wire to length
  long steps = lengthMm * config.stepsPerMm;
  stepper.move(steps);
  
  while (stepper.isRunning()) {
    stepper.run();
  }
  
  // Cut
  cuttingServo.write(config.servoCutAngle);
  delay(500);
  cuttingServo.write(config.servoReleaseAngle);
  delay(500);
  
  machineState.currentPositionMm = stepper.currentPosition() / config.stepsPerMm;
  machineState.isBusy = false;
  
  sendJobComplete();
}

void executeJob(JsonObject job) {
  machineState.currentJobId = job["id"].as<String>();
  float length = job["length_mm"];
  int quantity = job["quantity"];
  
  machineState.isBusy = true;
  
  for (int i = 0; i < quantity; i++) {
    if (!machineState.isBusy) break;  // Check if stopped
    
    executeAutoCut(length);
    delay(1000);  // Pause between cuts
  }
  
  machineState.currentJobId = "";
  machineState.isBusy = false;
  sendJobComplete();
}

void startJog(String direction) {
  if (machineState.isBusy) return;
  
  machineState.isBusy = true;
  
  if (direction == "forward") {
    stepper.moveTo(stepper.currentPosition() + 1000000);  // Large number for continuous movement
  } else {
    stepper.moveTo(stepper.currentPosition() - 1000000);
  }
}

void stopJog() {
  stepper.stop();
  machineState.isBusy = false;
}

void sendStatusUpdate() {
  if (!machineState.isConnected) return;
  
  DynamicJsonDocument doc(512);
  doc["type"] = "status_update";
  doc["is_busy"] = machineState.isBusy;
  doc["position_mm"] = machineState.currentPositionMm;
  doc["current_job"] = machineState.currentJobId;
  doc["is_homed"] = machineState.isHomed;
  
  String message;
  serializeJson(doc, message);
  webSocket.sendTXT(message);
}

void sendJobComplete() {
  if (!machineState.isConnected) return;
  
  DynamicJsonDocument doc(256);
  doc["type"] = "job_complete";
  doc["job_id"] = machineState.currentJobId;
  
  String message;
  serializeJson(doc, message);
  webSocket.sendTXT(message);
}