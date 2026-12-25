document.addEventListener('DOMContentLoaded', async () => {
    const video = document.getElementById('videoElement');
    const status = document.getElementById('status');

    try {
        // Request Camera and Microphone Access
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' }, // Back camera
            audio: true 
        });

        video.srcObject = stream;
        status.textContent = "Live: Camera & Mic Active";
        
        // Keep screen on (if supported by browser/capacitor)
        if (window.Capacitor && window.Capacitor.Plugins) {
             // Optional: Use Capacitor plugins to keep screen on or hide status bar
        }

    } catch (err) {
        console.error("Error accessing media devices.", err);
        status.textContent = "Error: " + err.message;
    }
});
