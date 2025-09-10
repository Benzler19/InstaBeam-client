import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import GROBAL from "../../GLOBAL";
import { MatchModel } from "../../models";
const socket = io.connect(`${GROBAL.BASE_SERVER.URL}`);

const View = () => {
  const [showQR, setShowQR] = useState(true);
  const [currentImage, setCurrentImage] = useState(null);
  const [imageQueue, setImageQueue] = useState([]);
  const timeoutRef = useRef(null);

  // รับรูปภาพใหม่จาก socket แล้วใส่ในคิว
  useEffect(() => {
    socket.on("manageCaption", (data) => {
      // แก้ไขการจัดการข้อมูลที่ส่งมาจาก socket
      // ถ้า data เป็น array ให้ map เพื่อดึง data ที่อยู่ข้างในออกมา
      const incoming = Array.isArray(data) ? data.map((item) => item.data) : [data.data];
      setImageQueue((prev) => {
        const newQueue = [...prev, ...incoming].sort((a, b) => new Date(a.create_date) - new Date(b.create_date));
        return newQueue;
      });
    });

    return () => {
      socket.off("manageCaption");
    };
  }, []);

  // จัดการแสดงภาพทีละภาพ + ตั้ง timeout ลบภาพเมื่อครบ 30 วิ
  useEffect(() => {
    if (currentImage) {
      timeoutRef.current = setTimeout(() => {
        setCurrentImage(null);
        setImageQueue((prev) => prev.slice(1));
      }, 30000);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [currentImage]);

  // ดึงภาพถัดไปจากคิวเมื่อไม่มี currentImage
  useEffect(() => {
    if (!currentImage && imageQueue.length > 0) {
      setCurrentImage(imageQueue[0]);
      setShowQR(false);
    }

    if (!currentImage && imageQueue.length === 0) {
      setShowQR(true);
    }
  }, [currentImage, imageQueue]);

  return (
    <div className="w-screen h-screen fixed">
      <div className="w-full h-full bg-[url('/img/bg.png')] bg-cover bg-center bg-no-repeat">
        {showQR ? (
          <div className="grid grid-cols-2 h-[100vh] items-center">
            <div className="flex justify-center">
              <img src="/img/qr-code.png" className="w-[400px]"></img>
            </div>
            <div
              className="text-[100px] flex items-center"
              style={{
                color: "white",
                WebkitTextStroke: "3px black",
                textStroke: "3px black",
              }}
            >
              สแกนฉัน
            </div>
          </div>
        ) : (
          currentImage && (
            <div className="grid grid-cols-2 h-[100vh] items-center">
              <div className="flex justify-center">
                <img
                  src={currentImage?.data?.file_name ? `${import.meta.env.VITE_BASE_URL}${currentImage?.data?.file_name}` : `/img/bg.png`}
                  className="max-w-[500px] max-h-[800px] object-contain"
                />
              </div>
              <div
              className="text-[100px] flex items-center"
              style={{
                color: "black",
                WebkitTextStroke: "10px white",
                textStroke: "10px white",
              }}
            >
                {currentImage?.data?.caption_name || ""}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default View;
