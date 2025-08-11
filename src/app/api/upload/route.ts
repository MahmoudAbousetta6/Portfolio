
import { NextRequest, NextResponse } from 'next/server';
import { ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';

// Helper function to delete previous files from Firebase Storage
async function deletePreviousFiles(subfolder: string, isReplacement: boolean = false) {
  if (!storage || !isReplacement) return;
  
  try {
    const folderRef = ref(storage, subfolder);
    const result = await listAll(folderRef);
    
    const deletePromises = result.items.map(async (item) => {
      try {
        await deleteObject(item);
      } catch (error) {
        
      }
    });
    
    await Promise.all(deletePromises);
  } catch (error) {
    
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData();
    
    const file: File | null = data.get('file') as unknown as File;
    const type: 'image' | 'video' | 'resume' | null = data.get('type') as any;
    const isReplacement: boolean = data.get('isReplacement') === 'true';

    

    if (!file || !type) {
      return NextResponse.json({ error: 'No file or type provided.' }, { status: 400 });
    }

    
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate filename
    const fileExtension = file.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    
    // Check if Firebase storage is available
    if (!storage) {
        
        if (type === 'resume') {
            const resumePath = path.join(process.cwd(), 'public', 'resume.pdf');
            await fs.writeFile(resumePath, buffer);
            return NextResponse.json({ success: true, path: '/resume.pdf' });
        }
        
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        const subfolder = type === 'image' ? 'images' : 'videos';
        const uploadPath = path.join(uploadDir, subfolder);
        
        // Ensure directories exist
        await fs.mkdir(uploadPath, { recursive: true });
        
        const filePath = path.join(uploadPath, fileName);
        await fs.writeFile(filePath, buffer);
        
        const publicPath = `/uploads/${subfolder}/${fileName}`;
        return NextResponse.json({ success: true, path: publicPath });
    }

    // Use Firebase Storage
    
    // Determine the appropriate subfolder based on file type
    let subfolder;
    if (type === 'resume') {
        subfolder = 'resumes';
    } else if (type === 'image') {
        subfolder = 'images';
    } else if (type === 'video') {
        subfolder = 'videos';
    } else {
        subfolder = 'others';
    }
    
    
    // Delete previous files if this is a replacement upload
    if (isReplacement && (type === 'resume' || type === 'image')) {
        await deletePreviousFiles(subfolder, isReplacement);
    }
    
    const storageRef = ref(storage, `${subfolder}/${fileName}`);

    // Upload file to Firebase Storage
    try {
        await uploadBytes(storageRef, buffer, {
            contentType: file.type,
        });
    } catch (uploadError: any) {
        return NextResponse.json({ 
            error: 'Failed to upload file to Firebase Storage.',
            details: uploadError.message 
        }, { status: 500 });
    }

    // Get the public download URL
    try {
        const downloadURL = await getDownloadURL(storageRef);
        return NextResponse.json({ success: true, path: downloadURL });
    } catch (urlError: any) {
        return NextResponse.json({ 
            error: 'Failed to get download URL.',
            details: urlError.message 
        }, { status: 500 });
    }
    
  } catch (error: any) {
    return NextResponse.json({ 
      error: 'Failed to upload file.',
      details: error.message 
    }, { status: 500 });
  }
}

    
