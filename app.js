let device;
let server;
let sensorChar;
let motorChar;

const SERVICE_UUID = '0000abcd-0000-1000-8000-00805f9b34fb';
const SENSOR_UUID = 'abcdefab-1234-1234-1234-abcdefabcdef';
const MOTOR_UUID = 'fedcba98-7654-3210-7654-abcdefabcdef';

document.getElementById('connectBtn').addEventListener('click', async () => {
//   if (!navigator.bluetooth) {
//       alert('Web Bluetooth nicht verfügbar. Bitte Safari auf iOS verwenden.');
//       return;
//    }

    try {
        device = await navigator.bluetooth.requestDevice({
            filters: [{ services: [SERVICE_UUID] }]
        });

        server = await device.gatt.connect();

        const service = await server.getPrimaryService(SERVICE_UUID);
        sensorChar = await service.getCharacteristic(SENSOR_UUID);
        motorChar = await service.getCharacteristic(MOTOR_UUID);

        await sensorChar.startNotifications();
        sensorChar.addEventListener('characteristicvaluechanged', handleSensorUpdate);

        alert('Verbunden mit ESP32!');
    } catch (error) {
        console.error(error);
        alert(`Verbindung fehlgeschlagen: ${error.message}`);
    }
});

function handleSensorUpdate(event) {
    const value = new TextDecoder().decode(event.target.value);
    const lux = parseFloat(value);
    const luxDiv = document.getElementById('luxValue');
    luxDiv.innerText = `Lux: ${lux.toFixed(2)}`;

    if (lux < 100) luxDiv.style.backgroundColor = 'red';
    else if (lux < 500) luxDiv.style.backgroundColor = 'yellow';
    else luxDiv.style.backgroundColor = 'green';
}

async function sendMotorCommand(cmd) {
    if (!motorChar) {
        alert('Motor nicht verbunden!');
        return;
    }
    await motorChar.writeValue(new TextEncoder().encode(cmd));
    const motorLabel = document.getElementById('motorStatus');
    motorLabel.innerText = `Motor: ${cmd}`;
    motorLabel.style.backgroundColor = cmd === 'FORWARD' ? 'green' :
                                  cmd === 'BACKWARD' ? 'blue' : 'lightgrey';
}

async function setSpeed(value) {
    if (!motorChar) return;
    await motorChar.writeValue(new TextEncoder().encode(`SPEED:${value}`));
}

