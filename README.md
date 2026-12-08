# fact
Chatik


``` 
start sound
gst-launch-1.0 \
  alsasrc device="hw:1,0" ! \
    queue max-size-time=20000000 ! \
    audioconvert ! \
    audioresample ! \
    audio/x-raw,channels=1,rate=16000 ! \
         opusenc bitrate=20000 ! \
   rtpopuspay ! \
     udpsink host=127.0.0.1 port=9000
     
     gst-launch-1.0 \
     
     
     
     gst-launch-1.0 \
   libcamerasrc ! queue ! capsfilter caps=video/x-raw,width=820,height=400,format=NV12,interface-mode=progressive ! \
  v4l2h264enc extra-controls="controls,repeat_sequence_header=1"  ! \
  'video/x-h264,level=(string)4' ! h264parse ! queue ! rtph264pay pt=96 ! udpsink host=5.35.88.151 port=5000 \
  alsasrc device="hw:3,0" ! \
    queue max-size-time=20000000 ! \
    audioconvert ! \
    audioresample ! \
    audio/x-raw,channels=1,rate=16000 ! \
         opusenc bitrate=20000 ! \
   rtpopuspay ! \
     udpsink host=5.35.88.151 port=9000
     
     check stream
     
     gst-launch-1.0 udpsrc port=9000 caps="application/x-rtp, media=audio, encoding-name=OPUS, clock-rate=48000, payload=96" ! \
  rtpopusdepay ! opusdec ! \
  queue ! \
  autoaudiosink
  
  
  gst-launch-1.0 -v \
  udpsrc port=5000 caps="application/x-rtp,media=video,clock-rate=90000,encoding-name=H264,payload=96" ! \
  rtph264depay ! \
  avdec_h264 ! \
  autovideosink

```

# Smash Hit Mesh Baker for WebGL (`bake_mesh.py`)


![Alt smash hit](https://chatikon.ru/img1/smashhit-screen.png)


A modified Python tool for baking 3D level meshes from **Smash Hit** (originally created by Mediocre / Dennis Gustafsson) XML templates into a format ready for **WebGL** rendering.

> 🎮 **Live WebGL Port Demo:** Play the browser port in action and stream your gameplay in real time without lag at **[Chatikon.ru](https://chatikon.ru)**

---

## 📖 Background & Why This Exists

While working on a pure JavaScript / WebGL browser port of the classic mobile physics game *Smash Hit*, I extracted the original game assets and discovered the community's `bake_mesh.py` script used for modding.

However, the original game's OpenGL engine uses a camera orientation and coordinate system that differs from standard WebGL conventions. Baking meshes with the vanilla modding script resulted in inverted geometry, flipped normals, and misaligned corridors/pedestals when rendered in a browser.

This repository provides a tailored version of `bake_mesh.py` that transforms coordinates, normals, and winding orders during the baking process so that levels, obstacles, and crystals match the original game's look and feel out of the box in WebGL.

---

## ✨ Key Modifications

- **WebGL Coordinate System Alignment:** Adjusted axis orientation and camera-space transformations to match standard right-handed WebGL view matrices.
- **Correct Face Winding & Normals:** Fixed inverted faces so backface culling and lighting work properly in WebGL shaders.
- **Browser-Ready Output:** Generates clean geometry data ready to be parsed into WebGL buffers (`ARRAY_BUFFER` / `ELEMENT_ARRAY_BUFFER`).

---

## 🚀 Usage

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd YOUR_REPO_NAME
   ```

2. **Requirements:**
   - Python 3.x (uses standard library modules; add any extra dependencies here if you used `numpy`, etc.)

3. **Bake a mesh from an XML template:**
   ```bash
   python bake_mesh.py input_template.xml output_mesh.bin
   ```
   *(Adjust the CLI arguments above if your script uses specific flags like `-i` / `-o` or outputs `.json`)*

---

## 🛠️ Project Status & Roadmap

This tool is part of an ongoing hobby project to bring *Smash Hit* to modern web browsers with zero downloads and native **WebRTC** live streaming support.

- [x] Reverse-engineering asset structure & XML level templates
- [x] Fixing OpenGL-to-WebGL coordinate & camera mismatches in `bake_mesh.py`
- [x] Rendering corridors, pedestals, and basic obstacles in WebGL
- [ ] Full glass-shattering physics & audio synthesis parity
- [ ] One-click WebRTC gameplay broadcasting on [Chatikon.ru](https://chatikon.ru)

---

## ⚠️ Disclaimer

This is an unofficial fan/educational tool created for interoperability, research, and preservation purposes. *Smash Hit* and all original game assets are the property of **Mediocre AB**. Please use your own legally obtained game files.

---

## 📬 Contact & Author

Created by an independent Node.js & WebGL enthusiast.
- **Website & Live Demo:** [Chatikon.ru](https://chatikon.ru/games/smash_hit)
- **Telegram:** [@Globik2](https://t.me/Globik2)
- **Email:** chatikon411@gmail.com
