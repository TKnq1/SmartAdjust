// Elemente aus dem HTML holen
const statusText = document.getElementById('status-text');
const subText = document.getElementById('sub-text');
const angleXDisplay = document.getElementById('angle-x');
const angleYDisplay = document.getElementById('angle-y');
const bubble = document.getElementById('level-bubble');
const actionBtn = document.getElementById('action-btn');

// Sensor-Aktivierung beim Klick auf den Button
actionBtn.addEventListener('click', () => {
    // Prüfen, ob es ein iOS-Gerät ist, das eine explizite Erlaubnis braucht
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
            .then(permissionState => {
                if (permissionState === 'granted') {
                    startTracking();
                } else {
                    alert('Zugriff auf Sensoren wurde verweigert.');
                }
            })
            .catch(console.error);
    } else {
        // Android und andere Browser brauchen meist keine extra Erlaubnis
        startTracking();
    }
});

function startTracking() {
    statusText.innerText = "Sensor aktiv!";
    subText.innerText = "Bewege dein Handy, um die Wasserwaage zu testen.";
    actionBtn.innerText = "Verbunden mit PC...";
    actionBtn.style.background = "#00ff88";
    actionBtn.style.color = "#121214";

    // Das Event für die Ausrichtung des Geräts starten
    window.addEventListener('deviceorientation', handleOrientation);
}

function handleOrientation(event) {
    // beta: vornüber/rücküber Neigung (-180 bis 180)
    // gamma: links/rechts Neigung (-90 bis 90)
    let beta = event.beta; 
    let gamma = event.gamma;

    // Werte auf eine Nachkommastelle runden für die Anzeige
    angleXDisplay.innerText = `X: ${gamma.toFixed(1)}°`;
    angleYDisplay.innerText = `Y: ${beta.toFixed(1)}°`;

    // Visualisierung auf dem Handy-Bildschirm (Damit wir sehen, ob es klappt)
    // Wir begrenzen die Bewegung der Kugel, damit sie nicht aus dem Kreis fliegt
    let moveX = Math.max(-100, Math.min(100, gamma * 3));
    let moveY = Math.max(-100, Math.min(100, beta * 3));

    // Die Kugel per CSS verschieben
    bubble.style.transform = `translate(${moveX}px, ${moveY}px)`;
}