import { useDropzone } from "react-dropzone";
import { useEffect } from "react";
import documentLogo from "../assets/Document.svg"

interface UploadFileProps {
    isImporting: boolean,
    onImportComplete: () => void;
}

export default function UploadFile({ isImporting, onImportComplete }: UploadFileProps) {
    const onDrop = async (files: File[]) => {
        try {
            const formData = new FormData();
            formData.append('file', files[0]);
            const res = await fetch('http://localhost:8000/document/', {
                method: 'POST',
                body: formData,
                credentials: 'include',
            });
            if (!res.ok) {
                throw Error('Unable to upload file');
            }
            else if (files[0].type !== 'application/pdf') {
                throw Error('File must be a PDF');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const { getRootProps, getInputProps, isDragActive, open} = useDropzone({
        accept: {'application/pdf': ['.pdf']},
        multiple: false,
        onDrop
    });

    useEffect(() => {
        if (isImporting) {
            open();
            onImportComplete();
        }

    }, [isImporting]);

    return (
        <div {...getRootProps() } className="flex flex-col my-4">
            <div className="flex h-28 w-72 shrink-0 items-center justify-center gap-4 overflow-hidden rounded-lg border border-dashed border-[#D6D3CA] p-4">
            <img src={documentLogo} alt='folder' className="h-8 w-8 shrink-0"/>
            <input {...getInputProps() }/>
                <div className="text-center text-sm font-bold">
                { isDragActive ? <p>Drop the file here</p> : <p>Drag & drop CSV file here</p>}
                </div>
            </div>
            <div>
                <p className="text-gray-800 py-4 text-sm">
                    or use the import button above
                </p>
            </div>
            
        </div>
    );
}