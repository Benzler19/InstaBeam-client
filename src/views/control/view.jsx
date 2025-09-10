import React, { useState, useEffect, useRef } from "react";
import { useHistory } from "react-router-dom";
import { Button, InputText, Image, Toast } from "primereact";
import { CaptionModel, AttachmentModel, UploadModel } from "../../models";
import io from "socket.io-client";
import GROBAL from "../../GLOBAL";
import Swal from "sweetalert2";

const socket = io.connect(`${GROBAL.BASE_SERVER.URL}`);
const caption_model = new CaptionModel();
const attachment_model = new AttachmentModel();
const upload_model = new UploadModel();

const View = () => {
  const [preview, setPreview] = useState(null);
  const toastRef = useRef(null);
  const [state, setState] = useState({
    caption_table_uuid: "e3ce605b-c7ef-4aef-890f-bbdf783403dd",
    caption_name: "",
    attachments: [],
    selectedFile: null,
  });
  const history = useHistory();

  // โหลด caption เดิม
  useEffect(() => {
    const fetchData = async () => {
      const caption = await caption_model.updateCaptionById({
        caption_table_uuid: state.caption_table_uuid,
      });
      setState((prev) => ({
        ...prev,
        caption_name: caption?.data?.caption_name || "",
      }));
    };
    fetchData();
  }, []);

  const handleInput = (e, name) => {
    let updateState = state;
    updateState[name] = e;
    setState(updateState);
  };

  const showToast = (severity, summary, detail, life = 3000) => {
    if (toastRef.current) {
      toastRef.current.show({ severity, summary, detail, life });
    } else {
      console.error("Toast ref is null");
    }
  };

  const checkSubmit = () => {
    if (state.caption_name === "" || state.caption_name === undefined) {
      showToast("warn", "โปรดกรอกข้อมูลให้ครบถ้วน", "กรุณาระบุแคปชัน");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!checkSubmit()) return;
    const dataInsert = {
      caption_table_uuid: state.caption_table_uuid,
      caption_name: state.caption_name,
      file_name: state.file_name,
    };
    console.log("dataInsert :>> ", dataInsert);
    const resAtt = await upload_model.insertUpload(state.formData);
    const res = await caption_model.insertCaption(dataInsert);
    if (res.require && resAtt.ok) {
      Swal.fire({
        title: "บันทึกข้อมูลเรียบร้อย",
        text: "",
        icon: "success",
        showConfirmButton: false,
        timer: 2000,
      });
            // }).then((v) => history.push("/"));
    } else {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !!!",
        text: "ไม่สามารถทำรายการได้กรุณาติดต่อแอดมิน !!!",
        icon: "error",
      });
    }
  };

  const handleUpload = (e) => {
    const file = e[0];
    const newName = Math.floor(Math.random() * 50000) + ".jpg";
    const formData = new FormData();
    formData.append("file", file, encodeURIComponent(newName));
    const previewUrl = URL.createObjectURL(file);

    setState({
      ...state,
      formData,
      file_name: newName,
      selectedFile: file,
    });

    setPreview(previewUrl);
  };

  return (
    <div className="w-screen h-screen">
      <div className="w-full h-full bg-cover bg-center bg-no-repeat">
        <div className="w-screen h-screen box-border bg-[url('/img/bg-is.png')] bg-cover bg-origin-padding bg-no-repeat bg-center">
          <div className="flex justify-center mt-8">
            <Toast ref={toastRef} />
            <div className="w-full max-w-2xl bg-slate-100 rounded-xl shadow-lg px-5 py-5 opacity-95">
              <div className="grid grid-cols-1 gap-4">
                <label className="text-lg font-medium">
                  เพิ่มแคปชันสุดเจ๋งของคุณ
                </label>
                <InputText
                  className="h-8"
                  placeholder="กรุณาระบุแคปชัน"
                  onChange={(e) => handleInput(e.target.value, "caption_name")}
                  required
                />
                <div className="mt-4 flex justify-center">
                  <label className="text-lg font-medium">อัปโหลดรูปภาพ</label>
                  <br />
                  <input
                    type="file"
                    accept="image/png, image/gif, image/jpeg"
                    onChange={(e) => handleUpload(e.target.files)}
                    style={{ display: "none" }}
                    ref={(input) => (window.fileInputRef = input)}
                  />
                </div>
                <div className="flex justify-center">
                  <Button
                    label="เลือกภาพ"
                    icon="pi pi-image"
                    severity="help"
                    rounded
                    className="mt-2"
                    pt={{
                      root: { className: "h-10" },
                    }}
                    onClick={() => window.fileInputRef?.click()}
                  />
                </div>
                {preview && (
                  <div className="mt-4 flex justify-center">
                    <Image src={preview} alt="Preview" width="250" preview />
                  </div>
                )}
                <div className="flex justify-center mt-10 gap-4">
                  <Button
                    label="บันทึก"
                    className="h-10 px-6"
                    onClick={handleSubmit}
                  />
                  <Button
                    label="ยกเลิก"
                    severity="info"
                    outlined
                    className="h-10 px-6"
                    onClick={() => history.push("/")}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default View;
