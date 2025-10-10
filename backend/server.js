import mqtt from "mqtt";
import express from "express";
import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// ====================== PostgreSQL ======================
const pool = new Pool({
  user: process.env.DB_USER || "iotdb",
  host: process.env.DB_HOST || "pg-iot",
  database: process.env.DB_NAME || "iotdata",
  password: process.env.DB_PASS || "123456",
  port: process.env.DB_PORT || 5432,
});

pool
  .connect()
  .then(() => console.log("✅ Connected to PostgreSQL"))
  .catch((err) => console.error("❌ PostgreSQL connection error:", err.message));

// ====================== MQTT ======================
const mqttHost = process.env.MQTT_HOST || "mqtt";
const mqttPort = process.env.MQTT_PORT || 1883;
const topic = process.env.MQTT_TOPIC || "demo/room1/sensor/state";

const mqttClient = mqtt.connect(`mqtt://${mqttHost}:${mqttPort}`);

mqttClient.on("connect", () => {
  console.log(`✅ Connected to MQTT Broker (${mqttHost}:${mqttPort})`);
  mqttClient.subscribe(topic, (err) => {
    if (err) console.error("❌ MQTT subscribe error:", err.message);
    else console.log(`📡 Subscribed to topic: ${topic}`);
  });
});

mqttClient.on("message", async (t, message) => {
  try {
    const data = JSON.parse(message.toString());
    const deviceId = data.device_id || "esp32wroom_demo_001";
    const { temp_c, hum_pct, rssi } = data;

    console.log(`📩 Data: ${deviceId} | ${temp_c}°C | ${hum_pct}% | RSSI=${rssi}`);

    await pool.query(
  "INSERT INTO public.sensor_data (device_id, temp_c, hum_pct, rssi) VALUES ($1, $2, $3, $4)",
  [data.device_id || "esp32", data.temp_c, data.hum_pct, data.rssi]
);
    console.log("✅ Data inserted into PostgreSQL");
  } catch (err) {
    console.error("❌ Error inserting data:", err.message);
  }
});

// ====================== EXPRESS ======================
app.get("/", (req, res) => res.send("🌐 IoT Backend running OK!"));

app.get("/api/sensor/latest", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM sensor_data ORDER BY id DESC LIMIT 1"
    );
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(8080, () => {
  console.log("🚀 Server running at http://localhost:8080");
});
