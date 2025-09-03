# Tedis - Redis Queue Monitor

A modern, full-featured Redis queue monitoring and management tool built with Express.js and Next.js.

## Features

- **Multi-Queue Support**: Monitor multiple Redis job queues simultaneously
- **Real-time Updates**: Live monitoring with automatic refresh
- **Redis Connection Options**: Support for direct connection, Redis URL, and SSH tunnels
- **Job Management**: View, retry, and delete jobs across different states
- **Modern UI**: Clean, responsive interface built with Tailwind CSS
- **Socket.io Support**: Real-time updates via WebSocket connections

## Architecture

- **Backend**: Express.js with TypeScript
- **Frontend**: Next.js with React Query for state management
- **Monorepo**: Turbo for efficient development and builds
- **Queue Support**: Bull/BullMQ Redis job queues

## Getting Started

### Prerequisites

- Node.js 18+ 
- Redis server
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd /Users/vishawdeepsingh/Desktop/TaptiAI/Tedis

# Install all dependencies
npm run install:all
```

### Development

```bash
# Start both backend and frontend
npm run dev

# Or start individually
npm run backend:dev  # Backend only (port 4000)
npm run frontend:dev # Frontend only (port 3001)
```

### Production Build

```bash
# Build all apps
npm run build

# Or build individually
npm run backend:build  # Build backend only
npm run frontend:build # Build frontend only
```

### Running Production

```bash
# Start backend in production
cd apps/backend
npm start

# Start frontend in production
cd apps/frontend
npm start
```

## Access Points

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:4000

## Usage

1. **Connect to Redis**: Enter your Redis connection details (host/port, URL, or SSH tunnel)
2. **View Queues**: See all detected Bull queues with job counts
3. **Monitor Jobs**: Click on any queue to view jobs by state (waiting, active, completed, failed, delayed)
4. **Manage Jobs**: Retry failed jobs or delete unwanted jobs

## Configuration

### Redis Connection

- **Direct**: Host, port, password, database
- **URL**: Redis connection string (e.g., `redis://localhost:6379`)
- **SSH Tunnel**: Connect through SSH with host, port, username, and password

### Queue Detection

The tool automatically detects Bull/BullMQ queues by scanning for Redis keys with the pattern `bull:*`.

## API Endpoints

### Redis Connection
- `POST /redis/connect` - Connect to Redis
- `POST /redis/disconnect` - Disconnect from Redis
- `GET /redis/test` - Test connection health
- `GET /redis/info` - Get connection status

### Queue Monitoring
- `GET /queues` - List all queues
- `GET /queues/:name` - Get queue details
- `GET /queues/:name/jobs/:state` - Get jobs by state
- `DELETE /queues/:name/jobs/:jobId` - Delete a job
- `POST /queues/:name/jobs/:jobId/retry` - Retry a failed job

## Project Structure

```
tedis/
├── apps/
│   ├── backend/           # Express.js API server
│   │   ├── src/
│   │   │   ├── routes/    # API routes
│   │   │   ├── services/  # Business logic
│   │   │   └── types/     # TypeScript types
│   │   └── package.json
│   └── frontend/          # Next.js web app
│       ├── app/          # Next.js app router
│       ├── components/   # React components
│       ├── lib/         # Utilities and API client
│       └── package.json
├── package.json          # Root package.json
└── turbo.json           # Turbo configuration
```

## Development Notes

- **No Encore Dependency**: Uses standard Express.js server
- **TypeScript**: Full TypeScript support across both apps
- **Hot Reload**: Both backend and frontend support hot reloading
- **Monorepo**: Turbo handles building and dev server coordination

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License