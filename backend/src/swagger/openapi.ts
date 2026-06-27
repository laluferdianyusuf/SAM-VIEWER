const apiResponseSchema = {
  type: "object",
  properties: {
    status: { type: "boolean" },
    status_code: { type: "integer" },
    message: { type: "string" },
    data: { type: "object", nullable: true },
  },
};

const securityCookie = [{ cookieAuth: [] as string[] }];
const securityBearer = [{ bearerAuth: [] as string[] }];

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "SAM Amman API",
    version: "5.0.0",
    description:
      "REST API for SAM Amman speed monitoring and data collection platform. " +
      "Authentication uses httpOnly JWT cookie (`token`) or Bearer token.",
  },
  servers: [
    { url: "http://localhost:2090", description: "Local development" },
  ],
  tags: [
    { name: "Health", description: "Liveness and readiness probes" },
    { name: "Auth", description: "Authentication and user management (v1)" },
    { name: "Devices", description: "Device registration (v2)" },
    { name: "Data", description: "Traffic data and videos (v3)" },
    { name: "Raspi", description: "Raspberry Pi operations (v4)" },
    { name: "Schedule", description: "Cron schedules (v5)" },
    { name: "Email", description: "Email recipients (v6)" },
    { name: "Logs", description: "System logs (v7)" },
    { name: "Location", description: "Locations (v8)" },
    { name: "UserDevice", description: "User-device assignments (v9)" },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "token",
        description: "JWT set by POST /api/v1/login/user",
      },
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ApiResponse: apiResponseSchema,
      LoginRequest: {
        type: "object",
        required: ["username", "password", "credential"],
        properties: {
          username: { type: "string" },
          password: { type: "string", format: "password" },
          credential: {
            type: "string",
            enum: ["Operator", "Admin", "Superadmin"],
          },
        },
      },
      RegisterRequest: {
        type: "object",
        required: ["username", "password"],
        properties: {
          username: { type: "string" },
          password: { type: "string", minLength: 8 },
          credential: {
            type: "string",
            enum: ["Operator", "Admin", "Superadmin"],
          },
        },
      },
      CreateScheduleRequest: {
        type: "object",
        required: ["samIds", "startTime", "type"],
        properties: {
          samIds: { type: "array", items: { type: "string" } },
          startTime: { type: "string", example: "23:00:00" },
          type: { type: "string", enum: ["daily", "12h"] },
        },
      },
      StopScheduleRequest: {
        type: "object",
        required: ["samIds"],
        properties: {
          samIds: { type: "array", items: { type: "string" } },
        },
      },
      ConfigureRaspiRequest: {
        type: "object",
        required: ["speed_limit"],
        properties: {
          speed_limit: { type: "number", minimum: 0 },
          record: { type: "number", minimum: 0 },
        },
      },
      CreateLocationRequest: {
        type: "object",
        required: ["loc"],
        properties: {
          loc: { type: "string" },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Liveness probe",
        responses: {
          "200": {
            description: "Service is running",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApiResponse" },
              },
            },
          },
        },
      },
    },
    "/health/ready": {
      get: {
        tags: ["Health"],
        summary: "Readiness probe (database)",
        responses: {
          "200": { description: "Database connected" },
          "503": { description: "Database unavailable" },
        },
      },
    },
    "/api/v1/login/user": {
      post: {
        tags: ["Auth"],
        summary: "Login user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful — JWT cookie set",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApiResponse" },
              },
            },
          },
          "401": { description: "Invalid credentials" },
        },
      },
    },
    "/api/v1/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout user",
        security: securityCookie,
        responses: { "200": { description: "Logout successful" } },
      },
    },
    "/api/v1/current/user": {
      get: {
        tags: ["Auth"],
        summary: "Get current authenticated user",
        security: securityCookie,
        responses: { "200": { description: "Current user" } },
      },
    },
    "/api/v1/register/user": {
      post: {
        tags: ["Auth"],
        summary: "Register user (Admin only)",
        security: securityCookie,
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" },
            },
          },
        },
        responses: { "201": { description: "User created" } },
      },
    },
    "/api/v1/getAll/user": {
      get: {
        tags: ["Auth"],
        summary: "List all users (Admin only)",
        security: securityCookie,
        parameters: [
          { name: "page", in: "query", schema: { type: "string" } },
          { name: "limit", in: "query", schema: { type: "string" } },
        ],
        responses: { "200": { description: "User list" } },
      },
    },
    "/api/v1/update/user/{userId}": {
      put: {
        tags: ["Auth"],
        summary: "Update user (Admin only)",
        security: securityCookie,
        parameters: [
          { name: "userId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { "200": { description: "User updated" } },
      },
    },
    "/api/v1/delete/user/{userId}": {
      delete: {
        tags: ["Auth"],
        summary: "Delete user (Admin only)",
        security: securityCookie,
        parameters: [
          { name: "userId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { "200": { description: "User deleted" } },
      },
    },
    "/api/v2/add/device": {
      post: {
        tags: ["Devices"],
        summary: "Add device (Admin only)",
        security: securityCookie,
        responses: { "201": { description: "Device created" } },
      },
    },
    "/api/v2/getAll/device": {
      get: {
        tags: ["Devices"],
        summary: "List all devices",
        security: securityCookie,
        responses: { "200": { description: "Device list" } },
      },
    },
    "/api/v2/update/device/{deviceId}": {
      put: {
        tags: ["Devices"],
        summary: "Update device (Admin only)",
        security: securityCookie,
        parameters: [
          { name: "deviceId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { "200": { description: "Device updated" } },
      },
    },
    "/api/v2/delete/device/{samId}": {
      delete: {
        tags: ["Devices"],
        summary: "Delete device (Admin only)",
        security: securityCookie,
        parameters: [
          { name: "samId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { "200": { description: "Device deleted" } },
      },
    },
    "/api/v2/system/info": {
      get: {
        tags: ["Devices"],
        summary: "Get system disk info (Admin only)",
        security: securityCookie,
        responses: { "200": { description: "System info" } },
      },
    },
    "/api/v3/get/summary": {
      get: {
        tags: ["Data"],
        summary: "Get data summary",
        security: securityCookie,
        responses: { "200": { description: "Summary data" } },
      },
    },
    "/api/v3/all/data/{samId}": {
      get: {
        tags: ["Data"],
        summary: "Get all data for device",
        security: securityCookie,
        parameters: [
          { name: "samId", in: "path", required: true, schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "string" } },
          { name: "limit", in: "query", schema: { type: "string" } },
        ],
        responses: { "200": { description: "Data list" } },
      },
    },
    "/api/v3/filter/data/{samId}": {
      get: {
        tags: ["Data"],
        summary: "Filter data by date range",
        security: securityCookie,
        parameters: [
          { name: "samId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { "200": { description: "Filtered data" } },
      },
    },
    "/api/v3/create/video/{samId}": {
      post: {
        tags: ["Data"],
        summary: "Upload video for device",
        security: securityCookie,
        parameters: [
          { name: "samId", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  video: { type: "string", format: "binary" },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Video uploaded" } },
      },
    },
    "/api/v4/raspi/{samId}/connect": {
      get: {
        tags: ["Raspi"],
        summary: "Check Raspberry Pi connection",
        security: securityCookie,
        parameters: [
          { name: "samId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { "200": { description: "Connection status" } },
      },
    },
    "/api/v4/raspi/{samId}/collect": {
      get: {
        tags: ["Raspi"],
        summary: "Collect data from Raspberry Pi",
        security: securityCookie,
        parameters: [
          { name: "samId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { "200": { description: "Collection result" } },
      },
    },
    "/api/v4/raspi/{samId}/configure": {
      post: {
        tags: ["Raspi"],
        summary: "Configure Raspberry Pi speed limit",
        security: securityCookie,
        parameters: [
          { name: "samId", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ConfigureRaspiRequest" },
            },
          },
        },
        responses: { "200": { description: "Configuration applied" } },
      },
    },
    "/api/v5/schedule/generate": {
      post: {
        tags: ["Schedule"],
        summary: "Generate collection schedule",
        security: securityCookie,
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateScheduleRequest" },
            },
          },
        },
        responses: { "201": { description: "Schedule created" } },
      },
    },
    "/api/v5/schedule/stop": {
      put: {
        tags: ["Schedule"],
        summary: "Stop schedule for devices",
        security: securityCookie,
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/StopScheduleRequest" },
            },
          },
        },
        responses: { "200": { description: "Schedule stopped" } },
      },
    },
    "/api/v5/schedule/active": {
      get: {
        tags: ["Schedule"],
        summary: "List active schedules",
        security: securityCookie,
        responses: { "200": { description: "Active schedules" } },
      },
    },
    "/api/v8/location/get": {
      get: {
        tags: ["Location"],
        summary: "List locations",
        security: securityCookie,
        responses: { "200": { description: "Location list" } },
      },
    },
    "/api/v8/location/create": {
      post: {
        tags: ["Location"],
        summary: "Create location (Admin only)",
        security: securityCookie,
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateLocationRequest" },
            },
          },
        },
        responses: { "201": { description: "Location created" } },
      },
    },
    "/api/v9/user-device/get/accessible/device": {
      get: {
        tags: ["UserDevice"],
        summary: "Get devices accessible to current user",
        security: securityCookie,
        responses: { "200": { description: "Accessible devices" } },
      },
    },
  },
};
