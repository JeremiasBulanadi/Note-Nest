<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run dev
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

# Note Nest API

A note taking API made with NestJs, Google OAuth, and MongoDB for Zeniark's technical assessment </br> By <i>Jeremias Bulanadi</i>.

## Features

- **User Management**: Create, read, update, and delete users
- **Note Management**: Create, read, update, and delete notes with ownership protection
- **Authentication**: Google OAuth integration for secure user authentication
- **Authorization**: Role-based access control (USER, ADMIN)
- **Pagination**: Built-in pagination for note listings
- **Tagging**: Organize notes with custom tags
- **API Documentation**: Complete Swagger/OpenAPI documentation

## Prerequisites

- Node.js (v18 or higher)
- MongoDB
- Google OAuth credentials

## Installation

```bash
npm install
```

## Environment Variables

Should be included for the sake of the assessment.</br>
Possibly sensitive credentials will be replaced after the assessment.

## Running & Testing the app

Run the backend:

```bash
# development
npm run dev

```

Then you can either test the endpoints using Postman, or the SwaggerDocs through **http://localhost:3000/api** , which is more convenient.

## API Documentation

The API documentation is automatically generated using Swagger/OpenAPI and is available at:

**http://localhost:3000/api**

Provided that the project is currently running.

### Features of the Documentation

- **Interactive API Explorer**: Test endpoints directly from the browser
- **Authentication Support**: JWT Bearer token authentication
- **Request/Response Examples**: Detailed examples for all endpoints
- **Schema Definitions**: Complete data models and validation rules
- **Error Responses**: Comprehensive error documentation
- **Filtering and Search**: Built-in filtering capabilities

### API Endpoints

#### Authentication (`/auth`)

- `GET /auth/google`
  - Initiate Google OAuth authentication
  - Use this route on a browser to authenticate and retrieve access token
- `GET /auth/google/callback`
  - Handles Google OAuth callback
  - Should not be manually navigated to

#### Users (`/users`)

- `POST /users` - Create a new user
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `PATCH /users/:id`
  - Update user (requires authentication)
  - Has ownership guards (bypassed by admin role)
- `DELETE /users/:id`
  - Delete user (requires authentication)
  - Has ownership guards (bypassed by admin role)
- `PATCH /users/:id/admin`
  - Make user an admin
  - No guards, purely out of convenience's sake of making an admin user

#### Notes (`/notes`)

- `POST /notes` - Create a new note (requires authentication)
- `GET /notes` - Get all notes with pagination and filtering
- `GET /notes/:id` - Get note by ID
- `PUT /notes/:id`
  - Update note (requires authentication)
  - Has ownership guards (bypassed by admin role)
- `DELETE /notes/:id`
  - Delete note (requires authentication)
  - Has ownership guards (bypassed by admin role)

### Authentication

1. Use the Google OAuth endpoints <b>(with your browser)</b> to authenticate
2. The API will return a JWT token upon successful authentication
3. Include the token in the Authorization header for protected endpoints:
   ```
   Authorization: Bearer <your-jwt-token>
   ```

### Query Parameters

#### Notes Pagination and Filtering

- `page` (number): Page number for pagination (default: 1)
- `limit` (number): Number of notes per page (default: 10)
- `tags` (string): Comma-separated list of tags to filter by

Example:

```
GET /api/notes?page=1&limit=5&tags=work,important
```

## Testing

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e

# test coverage
npm run test:cov
```

## License

This project is licensed under the MIT License.
