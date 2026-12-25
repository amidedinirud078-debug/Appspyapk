document.addEventListener('DOMContentLoaded', async () => {
    const video = document.getElementById('videoElement');
    const status = document.getElementById('status');
    const toggleCamera = document.getElementById('toggleCamera');
    let stream = null;

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach((track) => track.stop());
            stream = null;
        }

        video.srcObject = null;
        toggleCamera.textContent = 'Start camera';
    };

    toggleCamera.addEventListener('click', async () => {
        if (stream) {
            stopCamera();
            status.textContent = 'Camera stopped.';
            return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            status.textContent = 'Camera access is not available in this browser.';
            return;
        }

        toggleCamera.disabled = true;
        status.textContent = 'Requesting camera permission…';

        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' } },
                audio: false
            });
            video.srcObject = stream;
            await video.play();
            toggleCamera.textContent = 'Stop camera';
            status.textContent = 'Camera is on. The preview stays on this device.';
        } catch (error) {
            stopCamera();
            console.error('Unable to start camera preview.', error);
            status.textContent = error.name === 'NotAllowedError'
                ? 'Camera permission was denied. Allow camera access and try again.'
                : 'Could not start the camera. Check that it is available and try again.';
        } finally {
            toggleCamera.disabled = false;
        }
    });

    window.addEventListener('pagehide', stopCamera);
});
