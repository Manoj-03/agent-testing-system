import { APIRequestContext } from "@playwright/test";
import { ENV } from "../config/env";

export class ApiClient {
  static async getUser(request: APIRequestContext, userId: number) {
    return await request.get(`${ENV.apiBaseUrl}/users/${userId}`);
  }

  static async createPost(request: APIRequestContext, payload: any) {
    return await request.post(`${ENV.apiBaseUrl}/posts`, {
      data: payload
    });
  }

  static async getInvalidUser(request: APIRequestContext) {
    return await request.get(`${ENV.apiBaseUrl}/users/999999`);
  }

  static async updatePost(request: APIRequestContext, postId: number, payload: any) {
    return await request.put(`${ENV.apiBaseUrl}/posts/${postId}`, {
      data: payload
    });
  }

  static async patchPost(request: APIRequestContext, postId: number, payload: any) {
    return await request.patch(`${ENV.apiBaseUrl}/posts/${postId}`, {
      data: payload
    });
  }

  static async deletePost(request: APIRequestContext, postId: number) {
    return await request.delete(`${ENV.apiBaseUrl}/posts/${postId}`);
  }
}