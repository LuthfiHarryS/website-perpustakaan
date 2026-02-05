import React from 'react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

const ImagePreview = ({ image, onClose }) => {
  if (!image) return null;
  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center">
        <TransformWrapper>
            {({ zoomIn, zoomOut }) => (
                <>
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[101] flex gap-4">
                        <button onClick={() => zoomOut()} className="btn btn-circle bg-white text-black font-bold">-</button>
                        <button onClick={() => zoomIn()} className="btn btn-circle bg-white text-black font-bold">+</button>
                        <button onClick={onClose} className="btn btn-circle bg-red-500 text-white font-bold">✕</button>
                    </div>
                    <TransformComponent wrapperStyle={{width:"100vw", height:"100vh"}} contentStyle={{display:"flex", justifyContent:"center", alignItems:"center"}}>
                        <img src={image} className="max-w-[90vw] max-h-[90vh] object-contain" alt="Preview" />
                    </TransformComponent>
                </>
            )}
        </TransformWrapper>
    </div>
  );
};

export default ImagePreview;