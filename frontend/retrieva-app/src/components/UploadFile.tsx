import { useDropzone } from "react-dropzone";
import { useEffect, useState } from "react";
import documentLogo from "../assets/Document.svg"
import { apiUrl } from "../api/config"

export type ResumeUploadStatus = {
    name: string
    ok: boolean
    message: string
}

interface UploadFileProps {
    isImporting: boolean,
    onImportComplete: (status: ResumeUploadStatus) => void;
}

export default function UploadFile({ isImporting, onImportComplete }: UploadFileProps) {
    const [statusMessage, setStatusMessage] = useState('No resume added')
    const [statusKind, setStatusKind] = useState<'idle' | 'pending' | 'added' | 'error'>('idle')

    const reportStatus = (status: ResumeUploadStatus) => {
        setStatusMessage(status.message)
        setStatusKind(status.ok ? 'added' : 'error')
        onImportComplete(status)
    }

    const onDrop = async (files: File[]): Promise<void> => {
        const file = files[0]
        if (!file) {
            return
        }
        if (file.type !== 'application/pdf') {
            reportStatus({ name: file.name, ok: false, message: 'File must be a PDF' })
            return
        }

        setStatusMessage('Uploading resume…')
        setStatusKind('pending')
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await fetch(apiUrl('/document/'), {
                method: 'POST',
                body: formData,
                credentials: 'include',
            });
            if (!res.ok) {
                let message = 'Unable to upload file'
                try {
                    const body: { detail?: string } = await res.json()
                    if (typeof body.detail === 'string' && body.detail) {
                        message = body.detail
                    }
                } catch {
                    // Keep the fallback message when the response is not JSON.
                }
                reportStatus({ name: file.name, ok: false, message })
                return
            }
            const data: { filename?: string } = await res.json()
            const name = data.filename || file.name
            reportStatus({ name, ok: true, message: `Resume added · ${name}` })
        } catch (err) {
            console.error(err);
            reportStatus({ name: file.name, ok: false, message: 'Unable to upload file' })
        }
    };

    const { getRootProps, getInputProps, isDragActive, open} = useDropzone({
        accept: {'application/pdf': ['.pdf']},
        multiple: false,
        onDrop,
        onDropRejected: () => {
            reportStatus({ name: '', ok: false, message: 'File must be a PDF' })
        },
    });

    useEffect(() => {
        if (isImporting) {
            open();
        }
    }, [isImporting, open]);

    return (
        <div {...getRootProps() } className="flex flex-col my-4 w-full">
            <div className="flex h-28 w-full shrink-0 items-center justify-center gap-4 overflow-hidden rounded-lg border border-dashed border-[#D6D3CA] p-4">
            <img src={documentLogo} alt='folder' className="h-8 w-8 shrink-0"/>
            <input {...getInputProps() }/>
                <div className="text-center text-sm font-bold">
                { isDragActive ? <p>Drop the file here</p> : <p>Drag & drop PDF file here</p>}
                </div>
            </div>
            <p className={`py-4 text-sm ${statusKind === 'error' ? 'text-red-700' : 'text-gray-800'}`}>
                {statusMessage}
            </p>
        </div>
    );
}