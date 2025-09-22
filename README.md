# ScreenMirror

ScreenMirror is a real-time screen sharing application that allows seamless sharing of your laptop screen to mobile devices using WebRTC technology. Built with JavaScript, Node.js, and WebRTC, it enables users to view their computer screen on any mobile device through a responsive web interface without requiring any additional software installation.

## Features

- **Real-time Screen Sharing**: Share your laptop screen with mobile devices instantly
- **Cross-Platform Compatibility**: Works on any device with a modern web browser
- **Responsive Design**: Optimized interface for both desktop and mobile viewing
- **Fullscreen Mode**: View shared screens in fullscreen for better experience
- **Screen Rotation**: Rotate the viewing angle for optimal viewing on mobile devices
- **No Installation Required**: Pure web-based solution using WebRTC technology
- **Secure Peer-to-Peer Connection**: Direct connection between devices without intermediaries

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Node.js, Express.js
- **Real-time Communication**: WebRTC, Socket.IO
- **Media Capture**: MediaDevices API (getDisplayMedia)

## Prerequisites

- Node.js (v12 or higher)
- npm (comes with Node.js)
- A modern web browser (Chrome, Firefox, Edge, Safari)

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/screen-mirror.git
   ```

2. Navigate to the project directory:

   ```bash
   cd screen-mirror
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

## Usage

1. Start the server:

   ```bash
   npm start
   ```

2. Open your browser and navigate to:

   - Laptop (sharing device): `http://localhost:3000/laptop.html`
   - Phone (viewing device): `http://localhost:3000/phone.html`

3. On the laptop:

   - Click "Share Screen" when prompted
   - Select the screen or window you want to share

4. On the phone:
   - The shared screen will appear automatically
   - Use controls to rotate or fullscreen the view

## Project Structure

```
screen-mirror/
├── public/
│   ├── laptop.html     # Laptop interface for screen sharing
│   ├── phone.html      # Phone interface for viewing shared screens
│   └── client.js       # Client-side WebRTC implementation
├── server.js           # Node.js server with Socket.IO signaling
├── package.json        # Project dependencies and scripts
├── .gitignore          # Git ignore file
└── README.md           # Project documentation
```

## How It Works

1. The laptop user opens `laptop.html` and initiates screen sharing
2. The phone user opens `phone.html` to view the shared screen
3. WebRTC establishes a peer-to-peer connection between devices
4. Screen content is streamed in real-time with minimal latency
5. Socket.IO handles the signaling process for connection establishment

## Customization

### Changing Server Port

Edit `server.js` and modify the port number:

```javascript
const PORT = process.env.PORT || 3000; // Change 3000 to your preferred port
```

### Styling

Modify the CSS in `laptop.html` and `phone.html` to change the appearance:

- Color schemes
- Layout adjustments
- Button styles

## Troubleshooting

### Connection Issues

- Ensure both devices are on the same network
- Check firewall settings
- Verify the server is accessible from the phone

### Screen Sharing Not Working

- Make sure you're using a supported browser
- Check browser permissions for screen sharing
- Restart the browser if issues persist

### Audio Issues

- This application focuses on screen sharing only
- Audio sharing is not currently implemented

## Contributing

1. Fork the repository
2. Create a new branch: `git checkout -b feature-name`
3. Make your changes and commit them: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

**Prabesh Subedi**

- GitHub: [@prabeshsubedi](https://github.com/prabeshsubedi120)

## Acknowledgments

- WebRTC for enabling real-time communication
- Socket.IO for simplified WebSocket implementation
- Express.js for the web server framework
