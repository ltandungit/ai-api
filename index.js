const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const fs = require("fs");
const yaml = require("js-yaml");
const API_KEY = "my-secret-key";

const app = express();
app.use(express.json());

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "PoC RESTful AI API",
            version: "1.0.0",
            description: "PoC RESTful API with Swagger Documentation",
        },
        servers: [
            {
                url: "https://analytics-server-domain.com/api/v1",
                description: "PoC RESTful API Server",
            },
        ],
        paths: {
            "/analysis/imgUpload": {
                post: {
                    summary: "Upload image for AI-based analysis",
                    description: "Endpoint to upload an image for AI-based analysis.",
                    operationId: "uploadImages",
                    tags: ["Images Analysis"],
                    security: [
                        {
                            ApiKeyAuth: [],
                        },
                    ],
                    requestBody: {
                        required: true,
                        content: {
                            "multipart/form-data": {
                                schema: {
                                    type: "object",
                                    required: ["indexs", "files", "descriptions"],
                                    properties: {
                                        indexs: {
                                            type: "array",
                                            description: "Index of each image in the upload array",
                                            items: {
                                                type: "integer",
                                                example: 0
                                            }
                                        },
                                        files: {
                                            type: "array",
                                            description: "Image files to be uploaded",
                                            items: {
                                                type: "string",
                                                format: "binary",
                                                description: "Image files (JPEG or PNG format)",
                                            },
                                        },
                                        descriptions: {
                                            type: "array",
                                            description: "Description (metadata) for each image, matched by index with files[]",
                                            items: {
                                                type: "string",
                                                example: "Image of front of the contract signed on 2025-01-15"
                                            }
                                        },
                                    },
                                },
                                encoding: {
                                    indexs: {  
                                        type: "form",
                                        explode: true,
                                        contentType: "text/plain; charset=utf-8"
                                    },
                                    files: {
                                        type: "form",
                                        explode: true,
                                        contentType: ["image/jpeg", "image/png"],
                                    },
                                    descriptions: {
                                        type: "form",
                                        explode: true,
                                        contentType: "text/plain; charset=utf-8"
                                    },
                                },
                            },
                        },
                    },
                    responses: {
                        200: {
                            description: "All images uploaded and verified successfully or upload completed with some images failing verification",
                            content: {
                                "application/json": {
                                    schema: {
                                        $ref: "#/components/schemas/UploadResponse",
                                    },
                                    examples: {
                                        success: {
                                            summary: "All images uploaded and verified successfully",
                                            value: {
                                                success: true,
                                                message: "All images uploaded and verified successfully",
                                            },
                                        },
                                        partialSuccess: {
                                            summary: "Upload OK, but some images failed verification",
                                            value: {
                                                success: false,
                                                message: "Upload completed with some images failing verification",
                                                failedImages: [
                                                    {
                                                        index: 1,
                                                        filename: "image1.png",
                                                        reason: "contract not signed"
                                                    },
                                                    {
                                                        index: 4,
                                                        filename: "image4.jpeg",
                                                        reason: "No power outlet found"
                                                    }
                                                ]
                                            },
                                        },
                                    },
                                },
                            },
                        },
                        400: {
                            description: "Bad Request - Invalid input",
                            content: {
                                "application/json": {
                                    schema: {
                                        $ref: "#/components/schemas/ErrorResponse",
                                    },
                                    examples: {
                                        noFiles: {
                                            summary: "Invalid Input",
                                            value: {
                                                success: false,
                                                message: "No files were provided for upload",
                                            },
                                        },
                                    },
                                },
                            },
                        },
                        415: {
                            description: "Unsupported file Type - Invalid file format",
                            content: {
                                "application/json": {
                                    schema: {
                                        $ref: "#/components/schemas/ErrorResponse",
                                    },
                                    examples: {
                                        unsupportedType: {
                                            summary: "Unsupported File Type",
                                            value: {
                                                success: false,
                                                message: "Unsupported file type. Only JPEG and PNG are allowed.",
                                            },
                                        },
                                    },
                                },
                            },
                        },
                        401: {
                            description: "Unauthorized - Authentication required",
                            content: {
                                "application/json": {
                                    schema: {
                                        $ref: "#/components/schemas/ErrorResponse",
                                    },
                                    examples: {
                                        unauthorized: {
                                            summary: "Unauthorized",
                                            value: {
                                                success: false,
                                                message: "Invalid or missing API Key",
                                            },
                                        },
                                    },
                                },
                            },
                        },
                        500: {
                            description: "Internal Server Error",
                            content: {
                                "application/json": {
                                    schema: {
                                        $ref: "#/components/schemas/ErrorResponse",
                                    },
                                    examples: {
                                        serverError: {
                                            summary: "Server Error",
                                            value: {
                                                success: false,
                                                message: "An unexpected error occurred on the server.",
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                }
            },
        },
        components: {
            securitySchemes: {
                ApiKeyAuth: {
                    type: "apiKey",
                    in: "header",
                    name: "x-api-key",
                    description: "Provide your API key in the x-api-key header or as 'ApiKey <key>' in Authorization header.",
                },
            },
            schemas: {
                UploadResponse: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            description: "Indicates if the request overall was accepted",
                        },
                        message: {
                            type: "string",
                            description: "Response message",
                            example: "Images uploaded and verified successfully",
                        },
                        failedImages: {
                            type: "array",
                            description: "Details of images that failed verification",
                            items: {
                                type: "object",
                                properties: {
                                    index: {
                                        type: "integer",
                                        description: "Index of the failed image in the upload array",
                                        example: 1,
                                    },
                                    filename: {
                                        type: "string",
                                        description: "Filename of the failed image",
                                        example: "image1.png",
                                    },
                                    reason: {
                                        type: "string",
                                        description: "Reason for failure",
                                        example: "contract not signed",
                                    },
                                },
                            },
                        },
                    },
                },
                ErrorResponse: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            description: "Indicates if the request was successful",
                            example: false
                        },
                        message: {
                            type: "string",
                            description: "Error message",
                            example: "No files were provided for upload",
                        },
                    },
                },
            },
        }

    },
    apis: ["./index.js"],
};

const swaggerSpec = swaggerJsdoc(options);
// Export as JSON
// fs.writeFileSync("./openapi.json", JSON.stringify(swaggerSpec, null, 2));

// Export as YAML
const yamlSpec = yaml.dump(swaggerSpec, { noRefs: true });
fs.writeFileSync("./openapi.yaml", yamlSpec, "utf8");

// Swagger UI
app.use("/swagger", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// Apply middleware to API routes
app.use((req, res, next) => {
    const apiKey = req.header("x-api-key");

    if (!apiKey || apiKey !== API_KEY) {
        return res.status(401).json({
            success: false,
            message: "Invalid or missing API Key"
        });
    }

    next();
});

app.listen(3000, () => {
    console.log("API running at http://localhost:3000");
    console.log("Swagger at http://localhost:3000/swagger");
});