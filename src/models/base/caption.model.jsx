import { BaseFetch } from "../main-model"
export default class CaptionModel extends BaseFetch {
  getCaptionBy = (data) =>
    this.authFetch({
      url: "caption/getCaptionBy",
      method: "POST",
      body: JSON.stringify(data),
    })
  getCaptionById = (data) =>
    this.authFetch({
      url: "caption/getCaptionById",
      method: "POST",
      body: JSON.stringify(data),
    })
  insertCaption = (data) =>
    this.authFetch({
      url: "caption/insertCaption",
      method: "POST",
      body: JSON.stringify(data),
    })
  updateCaptionById = (data) =>
    this.authFetch({
      url: "caption/updateCaptionById",
      method: "POST",
      body: JSON.stringify(data),
    })
  deleteCaptionById = (data) =>
    this.authFetch({
      url: "caption/deleteCaptionById",
      method: "POST",
      body: JSON.stringify(data),
    })
}
