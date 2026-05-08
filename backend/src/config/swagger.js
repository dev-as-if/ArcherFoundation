import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Technical Institute API",
      version: "1.0.0",
      description: "Production-ready MERN backend APIs"
    },
    servers: [{ url: "http://localhost:5000/api" }]
  },
  apis: ["./src/routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;
