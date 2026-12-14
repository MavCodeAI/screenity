import React, { useState, useEffect, useContext, useRef } from "react";
import { Cropper } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";

import { ContentStateContext } from "../../context/ContentState";

const CropperWrap = () => {
  const [contentState, setContentState] = useContext(ContentStateContext);
  const [image, setImage] = useState(null);
  const cropperRef = useRef(null);
  // Guards against onChange firing during setCoordinates push: stale cropper
  // coords would otherwise overwrite state and revert CropUI inputs.
  const pushingToCropperRef = useRef(false);

  useEffect(() => {
    if (!cropperRef.current) return;
    if (!cropperRef.current.getCoordinates()) return;
    if (contentState.fromCropper) return;
    pushingToCropperRef.current = true;
    cropperRef.current.setCoordinates({
      top: contentState.top,
      left: contentState.left,
      width: contentState.width,
      height: contentState.height,
    });
    pushingToCropperRef.current = false;
    if (contentState.top != cropperRef.current.getCoordinates().top) {
      setContentState((prevState) => ({
        ...prevState,
        top: cropperRef.current.getCoordinates().top,
      }));
    }
    if (contentState.left != cropperRef.current.getCoordinates().left) {
      setContentState((prevState) => ({
        ...prevState,
        left: cropperRef.current.getCoordinates().left,
      }));
    }
    if (contentState.width != cropperRef.current.getCoordinates().width) {
      setContentState((prevState) => ({
        ...prevState,
        width: cropperRef.current.getCoordinates().width,
      }));
    }
    if (contentState.height != cropperRef.current.getCoordinates().height) {
      setContentState((prevState) => ({
        ...prevState,
        height: cropperRef.current.getCoordinates().height,
      }));
    }
  }, [
    contentState.width,
    contentState.height,
    contentState.top,
    contentState.left,
  ]);

  const onChange = (cropper) => {
    if (!cropper || pushingToCropperRef.current) return;
    const coordinates = cropper.getCoordinates();
    if (!coordinates) return;
    setContentState((prevState) => ({
      ...prevState,
      top: coordinates.top,
      left: coordinates.left,
      width: coordinates.width,
      height: coordinates.height,
      fromCropper: true,
    }));
  };

  useEffect(() => {
    if (!contentState.blob) return;

    setImage(contentState.frame);
  }, [contentState.frame]);

  return (
    <div>
      <Cropper
        key={image || "empty-crop-frame"}
        src={image}
        ref={cropperRef}
        onChange={onChange}
        className={"cropper"}
        stencilProps={{
          grid: true,
        }}
        defaultSize={{
          width: contentState.width || undefined,
          height: contentState.height || undefined,
        }}
        backgroundWrapperClassName="CropperBackgroundWrapper"
        width={contentState.width}
        height={contentState.height}
        transitions={false}
        style={{ transition: "none" }}
      />
    </div>
  );
};

export default CropperWrap;
