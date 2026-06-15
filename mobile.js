const statusText = document.getElementById('status-text');
const subText = document.getElementById('sub-text');
const angleXDisplay = document.getElementById('angle-x');
const angleYDisplay = document.getElementById('angle-y');
const bubble = document.getElementById('level-bubble');
const actionBtn = document.getElementById('action-btn');

// Die Raum-ID aus dem Link auslesen (?room=room_1234)
const urlParams = new URLSearchParams(window.location.search);
const roomId = urlParams.get('room');

// Verbindung zum Live-Server herstellen
const client = mqtt.connect('wss://test.mosquitto.org:8081/mqtt');

actionBtn.addEventListener('click', () => {
    if (!roomId) {
        alert("Keine Raum-ID gefunden. Bitte scanne den QR-Code vom PC!");
        return;
    }

    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
            .then(permissionState => {
                if (permissionState === 'granted') {
                    startTracking();
                }
            }).catch(console.error);
    } else {
        startTracking();
    }
});

function startTracking() {
    statusText.innerText = "Verbunden!";
    subText.innerText = "Sende Daten live an den PC...";
    actionBtn.style.display = "none"; // Button ausblenden, da PC die Steuerung übernimmt

    window.addEventListener('deviceorientation', (event) => {
        let beta = event.beta;   // Vor/Zurück (-180 bis 180)
        let gamma = event.gamma; // Links/Rechts (-90 bis 90)

        // Werte auf Handy anzeigen
        angleXDisplay.innerText = `X: ${gamma.toFixed(1)}°`;
        angleYDisplay.innerText = `Y: ${beta.toFixed(1)}°`;

        // Kugel auf Handy bewegen
        let moveX = Math.max(-100, Math.min(100, gamma * 2));
        let moveY = Math.max(-100, Math.min(100, beta * 2));
        bubble.style.transform = `translate(${moveX}px, ${moveY}px)`;

        // Daten als Textpaket an den PC senden!
        const payload = JSON.stringify({ x: gamma, y: beta });
        client.publish(roomId, payload);
    });
}