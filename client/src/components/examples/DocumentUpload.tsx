import DocumentUpload from '../DocumentUpload';

export default function DocumentUploadExample() {
  const handleFileProcessed = (result: any) => {
    console.log('File processed:', result);
  };

  return <DocumentUpload onFileProcessed={handleFileProcessed} />;
}