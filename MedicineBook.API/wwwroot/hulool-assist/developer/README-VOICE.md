# Voice search — integration notes

File: `src/voice.js`. It adds the microphone button next to the send arrow.

## How it behaves

1. The first time, a privacy note asks the user not to say patient names, MRNs or other identifiers. Nothing listens until the user taps **Start voice search**.
2. While the user speaks, the words appear live in the search box.
3. When the user stops speaking, the question is **not sent automatically**. It stays in the box with "Heard: … Check it, then press Enter".
4. Medicine names that speech services split into ordinary words are joined and matched to the data. Examples: "safe tri axon" → ceftriaxone, "van co mycin" → vancomycin, "amlo dipine" → amlodipine.
5. Spoken phrases made only of real words are never joined. For example, "central line" is never turned into sertraline.
6. Errors (microphone blocked, nothing heard, no network) show a plain message.
7. Analytics record only that voice was used and whether it worked (`assist_voice`), never what was said.

## Where it works

| Where Hulool 360° runs | Voice works? | What is needed |
|---|---|---|
| Web page in Chrome, Edge or Samsung Internet (PC or Android) | Yes | Page served over **HTTPS** |
| Safari on iPhone, iPad or Mac | Yes | HTTPS. The user allows the microphone the first time |
| Inside an `<iframe>` of the Hulool app | Yes | The iframe must carry `allow="microphone"` |
| Firefox | No, browser limitation | The microphone button is hidden automatically |
| Native Android app (WebView) | Not by itself | Android WebView has no speech recognition. Use the native bridge below |
| Native iOS app (WKWebView) | Not reliably | Use the native bridge below |
| Opened as a file (`file://`) | Usually blocked by the browser | Serve it from the Hulool server |

Server headers: if the Hulool server sends `Permissions-Policy`, it must allow the microphone, for example `microphone=(self)`. With `microphone=()` the browser blocks it.

Network: Chrome and Edge send the audio to the browser maker's speech service (Google or Microsoft). Apple devices use Apple's service or on-device recognition. If the hospital network blocks these services, users see "Voice needs an internet connection" and can still type. The rest of Hulool 360° keeps working.

## Native app bridge (Android or iOS)

If Hulool is a native app showing this page in a WebView, the app can use the phone's own speech recognition. Android has `SpeechRecognizer`; iOS has `SFSpeechRecognizer`, which can run on-device.

1. Inject this object into the page:
   ```js
   window.HuloolNativeVoice = {
     start: function(){ /* ask the app to start listening */ },
     stop:  function(){ /* optional */ }
   };
   ```
   The microphone button appears automatically within about 5 seconds of the page loading.
2. When the app has the text, call `Voice.partial("text so far")` while the user is speaking (optional), then `Voice.receive("final text")`.
3. On an error, call `Voice.fail("no-speech" | "not-allowed" | "network" | "audio-capture")`.

The same privacy note, review step, name joining and analytics then apply.

## Tests

`tests/qa-voice.js` runs on all three builds with a simulated speech service. It checks:
- the consent note;
- that the question is reviewed before it is sent;
- 8 spoken questions, one or more per module, including split names;
- 20 ordinary spoken sentences that must stay unchanged;
- 3 error messages;
- that analytics do not store speech;
- the phone layout;
- the native-app bridge;
- a browser without speech support, where the microphone is hidden.
