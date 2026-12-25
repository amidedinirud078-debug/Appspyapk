const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const appScript = fs.readFileSync(path.join(__dirname, '../www/app.js'), 'utf8');

function createApp(getUserMedia) {
    const elements = new Map();
    const documentEvents = new Map();
    const windowEvents = new Map();

    for (const id of ['videoElement', 'status', 'toggleCamera']) {
        elements.set(id, {
            disabled: false,
            listeners: new Map(),
            srcObject: null,
            textContent: '',
            addEventListener(event, callback) {
                this.listeners.set(event, callback);
            },
            async play() {}
        });
    }

    const document = {
        addEventListener(event, callback) {
            documentEvents.set(event, callback);
        },
        getElementById(id) {
            return elements.get(id);
        }
    };

    vm.runInNewContext(appScript, {
        document,
        navigator: { mediaDevices: { getUserMedia } },
        window: {
            addEventListener(event, callback) {
                windowEvents.set(event, callback);
            }
        },
        console: { error() {} }
    });
    documentEvents.get('DOMContentLoaded')();

    return {
        button: elements.get('toggleCamera'),
        status: elements.get('status'),
        video: elements.get('videoElement'),
        pageHide: windowEvents.get('pagehide')
    };
}

test('camera starts only after a click and stops tracks on request', async () => {
    const track = { stop: () => { track.stopped = true; } };
    const stream = { getTracks: () => [track] };
    let request;
    const app = createApp(async (constraints) => {
        request = constraints;
        return stream;
    });

    assert.equal(request, undefined);
    await app.button.listeners.get('click')();
    assert.equal(request.audio, false);
    assert.equal(request.video.facingMode.ideal, 'environment');
    assert.equal(app.video.srcObject, stream);
    assert.equal(app.button.textContent, 'Stop camera');

    await app.button.listeners.get('click')();
    assert.equal(track.stopped, true);
    assert.equal(app.video.srcObject, null);
    assert.equal(app.button.textContent, 'Start camera');
});

test('permission denial leaves the camera off and explains how to retry', async () => {
    const error = new Error('denied');
    error.name = 'NotAllowedError';
    const app = createApp(async () => { throw error; });

    await app.button.listeners.get('click')();
    assert.match(app.status.textContent, /permission was denied/i);
    assert.equal(app.video.srcObject, null);
    assert.equal(app.button.disabled, false);
});

test('page hide stops an active camera stream', async () => {
    const track = { stop: () => { track.stopped = true; } };
    const stream = { getTracks: () => [track] };
    const app = createApp(async () => stream);

    await app.button.listeners.get('click')();
    app.pageHide();
    assert.equal(track.stopped, true);
    assert.equal(app.video.srcObject, null);
});
