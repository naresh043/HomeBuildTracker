import { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import multer from "multer";
import { ZodError } from "zod";

import { ApiError } from "../utils/ApiError";

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  if (process.env.NODE_ENV !== "production") {
    console.error(error);
  } else {
    const status = error instanceof ApiError ? error.statusCode : 500;
    if (status >= 500) {
      console.error("[ServerError]", error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * Malformed JSON body
   */
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({
      success: false,
      code: "INVALID_JSON",
      message: "Malformed JSON request body",
    });
  }

  /**
   * Multer file upload errors
   */
  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Receipt file cannot exceed 10 MB"
        : error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE"
          ? "Only one receipt file can be uploaded at a time"
          : "File upload failed";
    return res.status(422).json({
      success: false,
      code: error.code,
      message,
    });
  }

  /**
   * Zod validation error
   */
  if (error instanceof ZodError) {
    return res.status(422).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      details: error.flatten(),
    });
  }

  /**
   * Mongoose validation error
   */
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(422).json({
      success: false,
      code: "DATABASE_VALIDATION_ERROR",
      message: "Database validation failed",
    });
  }

  /**
   * Invalid MongoDB ObjectId
   */
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      code: "INVALID_ID",
      message: "Invalid resource ID",
    });
  }

  /**
   * Application error
   */
  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
      ...(error.details
        ? { details: error.details }
        : {}),
    });
  }

  /**
   * Unexpected error
   */
  return res.status(500).json({
    success: false,
    code: "INTERNAL_SERVER_ERROR",
    message: "Something went wrong",
  });
};