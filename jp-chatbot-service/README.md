# JP Chatbot Service

A chatbot service for the Job Portal application that helps users prepare for interviews using LangChain and OpenAI.

## Features

- Interview preparation assistance for jobs the user has applied to
- Personalized advice based on the user's CV and job description
- Interactive chat interface

## Flow

1. User opens the chatbox
2. System shows a button for "Support Preparing for Interview"
3. User clicks the button
4. System shows a default message and loads the user's job applications
5. User selects a job to prepare for
6. System generates personalized interview preparation advice based on the job description and the user's CV

## API Endpoints

- `POST /api/chatbot/sessions` - Create a new chat session
- `GET /api/chatbot/applications` - Get user's job applications
- `POST /api/chatbot/sessions/:sessionId/start` - Start interview preparation
- `POST /api/chatbot/sessions/:sessionId/messages` - Send a message in a chat session
- `GET /api/chatbot/sessions/:sessionId` - Get chat session history

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL
- RabbitMQ
- OpenAI API key

### Environment Variables

Create a `.env` file with the following variables:

```
# Application
PORT=8003
HOST=0.0.0.0

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=job-portal

# AMQP
AMQP_HOST=localhost
AMQP_PORT=5672
AMQP_USER=guest
AMQP_PASSWORD=guest
AMQP_VHOST=/job-portal

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# JWT
JWT_SECRET=your-jwt-secret
```

### Installation

```bash
# Install dependencies
npm install

# Build the application
npm run build

# Start the application
npm start

# Start in development mode
npm run dev
```

### Docker

```bash
# Build and start with Docker Compose
docker-compose up -d

# Build Docker image
docker build -t jp-chatbot-service .

# Run Docker container
docker run -p 8003:8003 --env-file .env jp-chatbot-service
```

## Integration with Frontend

To integrate with the frontend, add a new API endpoint in the frontend's Redux store and create a chat interface component.

## License

MIT
