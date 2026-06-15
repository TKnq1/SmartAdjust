const screenStart = document.getElementById('screen-start');
const screenLeveler = document.getElementById('screen-leveler');
const appSubtitle = document.getElementById('app-subtitle');
const qrPlaceholder = document.querySelector('.qr-placeholder');

const pcBubble = document.getElementById('pc-bubble');
const pcAngleX = document.getElementById('pc-angle-x');
const pcAngleY = document.getElementById('pc-angle-y');
const saveTableBtn = document.getElementById('save-table-btn');
const taskTitle = document.getElementById('current-task-title');
const taskDesc = document.getElementById('current-task-desc');

let tableCalibration = { x: 0, y: 0 };
let currentStep = 2;

// 1. Einzigartigen Raum für diese Sitzung erstellen
const sessionId = "room_" + Math.floor(Math.random() * 1000000);

// 2. WICHTIG: Der Link schickt das Handy zur mobile.html
const mobileUrl = `https://tknq1.github.io/SmartAdjust/mobile.html?room=${sessionId}`;

// 3. QR-Code generieren
qrPlaceholder.innerHTML = "";
new QRCode(qrPlaceholder, {
    text: mobileUrl,
    width: 180,
    height: 180
});

// 4. Verbindung zum Live-Server herstellen
// Alt:
// const client = mqtt.connect('wss://test.mosquitto.org:8081/mqtt');

// Neu (Test-Server der Eclipse Foundation – oft deutlich schneller):
const client = mqtt.connect('wss://mqtt.eclipseprojects.io:443/mqtt');

client.on('connect', () => {
    console.log('PC bereit. Warte auf Raum: ' + sessionId);
    client.subscribe(sessionId);
});

// 5. Wenn Daten vom Handy ankommen, schaltet der PC um!
client.on('message', (topic, message) => {
    const data = JSON.parse(message.toString());

    // PC-Bildschirm umschalten (Falls noch nicht geschehen)
    if (!screenStart.classList.contains('hidden')) {
        screenStart.classList.add('hidden');
        screenLeveler.classList.remove('hidden');
        appSubtitle.innerText = "Smartphone als Sensor aktiv!";
    }

    let currentX = data.x;
    let currentY = data.y;

    // Wenn wir bei Schritt 3 (Monitor) sind, Tischneigung abziehen
    if (currentStep === 3) {
        currentX = currentX - tableCalibration.x;
        currentY = currentY - tableCalibration.y;
    }

    // Werte auf dem PC aktualisieren
    pcAngleX.innerText = `X: ${currentX.toFixed(1)}°`;
    pcAngleY.innerText = `Y: ${currentY.toFixed(1)}°`;

    // Kugel auf dem PC bewegen
    let moveX = Math.max(-120, Math.min(120, currentX * 4));
    let moveY = Math.max(-120, Math.min(120, currentY * 4));
    pcBubble.style.transform = `translate(${moveX}px, ${moveY}px)`;
});

// Tischneigung speichern Button auf dem PC
saveTableBtn.addEventListener('click', () => {
    if (currentStep === 2) {
        tableCalibration.x = parseFloat(pcAngleX.innerText.replace('X: ', ''));
        tableCalibration.y = parseFloat(pcAngleY.innerText.replace('Y: ', ''));
        
        taskTitle.innerText = "Schritt 3: Monitor ausrichten";
        taskDesc.innerText = "Platziere das Handy jetzt oben auf deinem Monitor. Richte ihn aus, bis die Kugel auf dem PC exakt in der Mitte steht.";
        saveTableBtn.innerText = "Fertig!";
        saveTableBtn.style.background = "#0088ff";
        currentStep = 3;
    } else if (currentStep === 3) {
        taskTitle.innerText = "Monitor perfekt ausgerichtet!";
        taskDesc.innerText = "Gute Arbeit. Der Monitor steht im perfekten Winkel zu deinem Tisch.";
        saveTableBtn.style.display = "none";
    }
});