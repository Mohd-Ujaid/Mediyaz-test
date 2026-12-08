import ImageKit from "imagekit";

let _imagekit: ImageKit | null = null;

function getImageKit(): ImageKit {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

  if (!publicKey || !privateKey || !urlEndpoint) {
    throw new Error(
      "ImageKit configuration is missing. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT."
    );
  }

  if (!_imagekit) {
    _imagekit = new ImageKit({
      publicKey,
      privateKey,
      urlEndpoint,
    });
  }

  return _imagekit;
}

export async function uploadToImageKit(
  file: Buffer | string,
  folder: string,
  fileName: string
) {
  const imagekit = getImageKit();
  const rootFolder = process.env.IMAGEKIT_FOLDER || "MyProject";
  const cleanFolder = `/${rootFolder}/${folder}`.replace(/\/+/g, "/");

  return imagekit.upload({
    file,
    fileName,
    folder: cleanFolder,
  });
}

export async function deleteFromImageKit(fileId: string) {
  const imagekit = getImageKit();
  return imagekit.deleteFile(fileId);
}
