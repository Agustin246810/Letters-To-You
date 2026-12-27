LETTERS TO YOU — FRANDORY

FILES
- index.html: public page for reading the letters.
- style.css: responsive design for phones, tablets and desktop.
- script.js: displays the letters.
- letters.json: the collection of letters.
- admin.html: private editor to create and manage weekly letters.
- admin.css / admin.js: editor design and functionality.

PREVIEW LOCALLY
You can double-click index.html. If your browser blocks automatic access to letters.json, the page will show a file picker: select the letters.json file from this folder and press “Load my letters”. This is useful for local preview.
For a smoother preview (and to avoid selecting the file each time), open the folder through a local web server. If Python is installed, open a terminal in this folder and run:
  python -m http.server 8000
Then visit:
  http://localhost:8000
Public page: http://localhost:8000/index.html
Editor:      http://localhost:8000/admin.html

ADD A WEEKLY LETTER
1. Open admin.html through your website or local server.
2. Fill in the form and choose photographs if you want.
3. Press “Add this week's letter”.
4. Press “Download letters.json”.
5. Upload/replace the existing letters.json file in the same folder on your web hosting.
6. Refresh the public page. The new letter will appear at the top of the archive.

IMPORTANT
The editor does not automatically publish changes to your website. It creates an updated letters.json file. Replace that file on your hosting so the new letter is visible to everyone, including your girlfriend on her phone. Keep a backup copy of letters.json.

Photos are compressed and embedded in letters.json. Keep image sizes reasonable. Song links can point to Spotify, YouTube, or another music service. The browser will not autoplay music; the visitor must tap the music control if an audio file is configured in a future version.


OPENING INDEX WITHOUT A SERVER
The main page loads letters-data.js as a regular JavaScript file. This works when you double-click index.html (file://), without a file picker or local server.

ADDING A WEEKLY LETTER
1. Open admin.html.
2. Create the new letter and add photos.
3. Click Download letters-data.js.
4. Replace the existing letters-data.js in this project folder with the downloaded file.
5. Open index.html again. The new letter appears automatically.
You can also download letters.json as a backup or for other hosting workflows.

BACKGROUND MUSIC
1. Open admin.html.
2. In the Background music section, choose an MP3 (or another browser-supported audio file).
3. Click Download letters-data.js and replace the old letters-data.js in the project folder.
4. Open index.html and press the music button in the bottom-right corner. Browsers require a visitor click before playing audio; automatic sound playback is normally blocked.
Tip: use a reasonably compressed MP3 so letters-data.js does not become unnecessarily large.
