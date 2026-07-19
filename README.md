# CrewChat

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.x-010101?logo=socket.io&logoColor=white)](https://socket.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

CrewChat is a lightweight real-time group chat application built with Node.js, Express, and Socket.IO. It provides a simple browser-based way for multiple users to join a shared chat room, send messages instantly, and see who is online without requiring a database or complex authentication setup.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [How It Works](#how-it-works)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Database](#database)
- [Authentication](#authentication)
- [Screenshots](#screenshots)
- [Folder Structure](#folder-structure)
- [Configuration](#configuration)
- [Performance Features](#performance-features)
- [Security Features](#security-features)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)
- [Acknowledgements](#acknowledgements)

## Features

### Core chat experience

- ✅ Real-time messaging across connected clients
- ✅ Shared chat-room experience for multiple users
- ✅ Username-based join flow with validation
- ✅ Join and leave notifications for all participants
- ✅ Live active user list and online count
- ✅ Typing indicator for users currently composing a message

### User interface

- ✅ Clean, responsive chat UI with sidebar and main message area
- ✅ Emoji picker for quick message composition
- ✅ Dark mode toggle with browser persistence
- ✅ Character counter with visual warning states
- ✅ Auto-scrolling to the latest message
- ✅ Mobile-friendly sidebar behavior

### Reliability and UX

- ✅ Server-side and client-side input validation
- ✅ Empty-message prevention
- ✅ Message length limits for username and content
- ✅ Basic error handling and socket connection feedback

## Tech Stack

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript
- Socket.IO client
- Font Awesome icons

### Backend

- Node.js
- Express.js
- Socket.IO
- Native HTTP server

### Database

- None currently implemented
- State is stored in memory while the server is running

### Authentication

- None currently implemented
- Users join anonymously using a username prompt

### State Management

- In-memory server-side `Map` for active users
- In-memory server-side `Set` for typing users
- Browser `localStorage` for dark-mode preference

### Styling

- CSS custom properties for theming
- Flexbox and responsive layout patterns

### APIs

- Socket.IO event-based real-time API

### Libraries

- `express`
- `socket.io`
- `nodemon` (development)

### Deployment

- Can run on any Node.js-compatible host
- No Docker configuration is included in this repository

### Dev Tools

- npm
- nodemon

## Project Architecture

The project follows a simple client/server architecture:

```text
public/
  index.html      # Chat UI shell and layout
  style.css       # Visual styling, theme support, responsiveness
  script.js       # Frontend socket logic and UI interactions
server.js         # Express server and Socket.IO event handlers
package.json      # Scripts and dependencies
```

The frontend is served as static assets by Express, while the backend manages real-time communication through Socket.IO. All user state is kept in memory during runtime, which makes the app easy to run locally but means messages are not persisted across restarts.

## How It Works

```mermaid
flowchart LR
    A[User opens the app] --> B[Enter username]
    B --> C[Frontend connects via Socket.IO]
    C --> D[Server registers the user]
    D --> E[Broadcast join event and user list]
    E --> F[User sends a message]
    F --> G[Server broadcasts message to all connected clients]
    G --> H[Clients render the message instantly]
```

From start to finish, the app works like this:

1. A user enters a username in the welcome modal.
2. The browser connects to the Node.js server using Socket.IO.
3. The server stores the user in an in-memory active-user list.
4. New messages are broadcast to every connected client.
5. Join, leave, and typing events are updated in real time.

## Installation

### Prerequisites

- Node.js 18+ recommended
- npm

### Clone and install

```bash
git clone <repository-url>
cd chatapp
npm install
```

### Run locally

Production mode:

```bash
npm start
```

Development mode:

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

### Production build

No separate production build step is required. The app is served directly by Node.js and Express.

## Environment Variables

| Variable | Description                                                          | Required |
| -------- | -------------------------------------------------------------------- | -------- |
| PORT     | Port used by the HTTP server and Socket.IO server. Defaults to 3000. | No       |

No additional environment variables are currently required by the project.

## API Documentation

The backend exposes a real-time Socket.IO API rather than traditional REST endpoints.

| Method   | Endpoint            | Description                                                       | Authentication |
| -------- | ------------------- | ----------------------------------------------------------------- | -------------- |
| `emit`   | `user-join`         | Registers a username and adds the client to the shared chat room. | None           |
| `emit`   | `send-message`      | Sends a chat message to all connected clients.                    | None           |
| `emit`   | `typing`            | Announces whether the user is currently typing.                   | None           |
| `emit`   | `request-user-list` | Requests the current list of active users.                        | None           |
| `listen` | `receive-message`   | Receives broadcasted chat messages from the server.               | None           |
| `listen` | `user-joined`       | Receives join notifications.                                      | None           |
| `listen` | `user-left`         | Receives leave notifications.                                     | None           |
| `listen` | `update-user-list`  | Receives the current user list.                                   | None           |
| `listen` | `user-typing`       | Receives typing notifications from other users.                   | None           |

Example client emission:

```javascript
socket.emit("send-message", { text: "Hello from CrewChat" });
```

Example server broadcast:

```javascript
io.emit("receive-message", {
  username: "Alex",
  message: "Hello from CrewChat",
  timestamp: "10:30:45",
});
```

## Database

No persistent database is currently configured.

| Layer                      | Status          | Notes                                                                 |
| -------------------------- | --------------- | --------------------------------------------------------------------- |
| In-memory user store       | Implemented     | Active users are tracked with a server-side `Map` keyed by socket ID. |
| In-memory typing store     | Implemented     | Typing participants are tracked with a server-side `Set`.             |
| Persistent message history | Not implemented | Messages are not saved after the server restarts.                     |

## Authentication

Authentication is not implemented in the current version of the app.

- Users join the chat anonymously by entering a username.
- There are no login, registration, or role-based access controls.
- Protected routes are not present because the app is a single shared chat room.

## Screenshots

Placeholder screenshots will be added in a future update.

- Join screen placeholder: `screenshots/join-screen.png`
- Chat view placeholder: `screenshots/chat-view.png`
- Dark mode placeholder: `screenshots/dark-mode.png`

## Folder Structure

```text
chatapp/
├── public/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── server.js
├── package.json
└── README.md
```

### Important folders

- `public/` contains the static frontend assets served by Express.
- `server.js` contains the backend logic, Socket.IO event handlers, and in-memory state.
- Documentation files such as `QUICKSTART.md` and `ARCHITECTURE.md` provide setup and implementation context.

## Configuration

This project uses a very small configuration footprint:

- No Docker configuration is included.
- No `.env` file is required for basic local use.
- No build toolchain such as Vite, Next.js, or TypeScript is present.
- `nodemon` is available for development-time auto-restarts.

## Performance Features

The current implementation includes a few lightweight performance considerations:

- Fast event-driven real-time updates with Socket.IO
- Auto-scrolling only when new messages arrive
- Debounced typing indicator updates
- Minimal client-side rendering for each incoming message

## Security Features

The app includes some basic safeguards:

- Username and message length validation
- Empty-message prevention
- Sanitization of text before rendering in the DOM
- Basic CORS configuration for Socket.IO connections

> This is a demo-style chat application, so it is not intended to replace a production-grade secure messaging platform.

## Future Improvements

Realistic next steps for the project include:

- Persistent chat history with a database
- User authentication and profile management
- Private messaging and group rooms
- Message edit/delete support
- Moderation and content filtering
- File uploads and media sharing
- Docker support for easier deployment

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes and test them locally with `npm run dev`.
4. Open a pull request with a clear summary of what changed.

There are no automated tests in the repository yet. Update this section manually when test coverage is added.

## License

This project is licensed under the MIT License.

## Author
- GitHub: https://github.com/nikdotdev
- LinkedIn: https://www.linkedin.com/in/nikhil-thakur-39574b311/
- Portfolio: https://www.nikhilthakur.tech/

## Acknowledgements

- Node.js
- Express
- Socket.IO
- Font Awesome
- nodemon
- The open-source community

## 🎯 Future Enhancements

Potential features for future versions:

- Private messaging between users
- Message persistence (database)
- User authentication & profiles
- File sharing
- Voice/video calling
- Message reactions/reactions
- Chat rooms/channels
- Admin features
- Rate limiting

---

**Enjoy chatting! 💬**
