const statusText = document.getElementById('status-text');
const subText = document.getElementById('sub-text');
const actionBtn = document.getElementById('action-btn');
const levelContainer = document.querySelector('.level-container'); // Die Handy-Wasserwaage

const urlParams = new URLSearchParams(window.location.search);
const roomId = urlParams.get('room');

// Alt:
// const client = mqtt.connect('wss://test.mosquitto.org:8081/mqtt');

// Neu (Test-Server der Eclipse Foundation – oft deutlich schneller):
const client = mqtt.connect('wss://mqtt.eclipseprojects.io:443/mqtt');

actionBtn.addEventListener('click', () => {
    if (!roomId) {
        alert("Keine Raum-ID gefunden. Bitte scann den QR-Code vom PC!");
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
    statusText.innerText = "Sensor gekoppelt!";
    subText.innerText = "Schau jetzt auf deinen PC-Bildschirm und folge den Anweisungen.";
    actionBtn.style.display = "none"; 
    
    // WICHTIG: Wir blenden die Wasserwaage auf dem Handy AUS, 
    // damit der User weiß, dass er auf den PC schauen soll!
    if (levelContainer) {
        levelContainer.style.display = "none";
    }

    window.addEventListener('deviceorientation', (event) => {
        let beta = event.beta;   
        let gamma = event.gamma; 

        // Daten live an den PC senden
        const payload = JSON.stringify({ x: gamma, y: beta });
        client.publish(roomId, payload);
    });
}