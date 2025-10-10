# 🚀 Hướng dẫn chạy dự án IoT Demo (ESP32-C3 + Web + Flutter)

## 1. Chuẩn bị
Cần cài trên Windows:
- [Python 3.8+](https://www.python.org/downloads/) (có `pip`)
- [Flutter SDK 3.0+](https://flutter.dev/docs/get-started/install)
- [Git](https://git-scm.com/download/win)
- Arduino IDE (hoặc PlatformIO trên VS Code), khuyến nghị dùng Ardurino vì người chạy dùng Ardurino, không biết cách cài mấy cái kia, tóm lại là nó cài dễ, tiện, đỡ phải link lằng nhằng.
- ESP32-C3 (hoặc ESP32-S3), cảm biến DHT22, LED, Relay là cái motor gắn quạt ấy
- Kết nối Internet

---

## 2. Clone repo
Mở **PowerShell / CMD** ở thư mục bạn muốn chứa dự án, chạy:
```powershell
git clone https://github.com/nguyentrungkiet/demo_chuong4_3_1.git
cd demo_chuong4_3_1

## 3. Setup Python
Chạy trong thư mục gốc dự án (demo_chuong4_3_1):

python -m venv .venv
.venv\Scripts\activate
pip install paho-mqtt requests

## 4. Setup Flutter
Chạy trong thư mục app_flutter:

cd app_flutter
flutter config --enable-web    # bật 1 lần duy nhất
flutter pub get
flutter build web

👉 Sau khi build xong sẽ có thư mục app_flutter\build\web.

## 5. Chạy hệ thống
Chạy thủ công từng phần: Mở 3 cmd trong VS code (Lưu ý bật CMD, powershell không chạy)

//---Chạy trong thư mục simulators (Mô phỏng ESP32, thích thì chạy không thì thôi)---\\
cd simulators
python esp32_simulator.py

//----Web Dashboard Chạy trong thư mục web\src---\\
cd web\src
python -m http.server 3000
--> Mở http://localhost:3000/index.html

//---Flutter Web App Chạy trong thư mục app_flutter\build\web---\\
cd app_flutter\build\web
python -m http.server 8080
--> Mở http://localhost:8080/index.html

## Xong 3 bước này là cơ bản web và app đã chạy được

## 6. Cài đặt phần cứng ESP32-C3
///Kết nối chân
DHT22
VCC → 3.3V
GND → GND
Data → GPIO 4

///LED
(+) → GPIO 2 qua điện trở 220Ω
(–) → GND

///Relay (Fan)
IN → GPIO 5
VCC → 5V
GND → GND

///Nguồn ESP32-C3
5V → VIN
GND → GND
 
## 7. Cấu hình code
Mở file firmware_esp32s3\src\main.cpp, sửa:

const char* ssid = "Your_WiFi_Name";
const char* password = "Your_WiFi_Password";

const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;

///----Nạp code
- Mở Arduino IDE
- Tools → Board → chọn ESP32-C3 Dev Module
- Chọn đúng cổng COM
- Upload firmware

## 8. Kiểm tra hoạt động
- Mở Serial Monitor để xem log WiFi + MQTT.
- Nếu kết nối thành công, dữ liệu cảm biến từ ESP32 sẽ xuất hiện trên Web Dashboard và Flutter app.
- Simulator có thể tắt đi vì đã dùng thiết bị thật. 

cd web
npx serve src


flutter run -d edge -t lib/main_mqtt_web.dart


Đổi IP để chạy được khi dùng wifi khác:
- Vào main_mqtt_web.dart, chỉnh ip
- Vào Index của Web, chỉnh ip
- Vào chỉnh code của ESP32 thành IP đang dùng
- Vào .env, chỉnh Ip để lưu dữ liệu
chạy lệnh (bắt buộc)
docker compose down
docker compose up -d --build
