import { NextResponse } from 'next/server';
import { storage } from '@/lib/firebase';
import { ref, listAll } from 'firebase/storage';

export async function GET() {
  try {
    // Test 1: Check if Firebase app is initialized
    if (!storage) {
      return NextResponse.json({ 
        error: 'Storage service not available.',
        test: 'app_initialization',
        storage: null 
      }, { status: 500 });
    }

    // Test 2: Check environment variables
    const envVars = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? 'Set' : 'Missing',
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ? 'Set' : 'Missing',
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? 'Set' : 'Missing',
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ? 'Set' : 'Missing',
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ? 'Set' : 'Missing',
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ? 'Set' : 'Missing'
    };

    // Test 3: Try to create a reference
    const testRef = ref(storage, 'test-connection.txt');

    // Test 4: Try to list files in the root directory
    const rootRef = ref(storage, '/');
    
    try {
      const result = await listAll(rootRef);
      
      return NextResponse.json({ 
        success: true, 
        message: 'Firebase storage is working correctly',
        environment: envVars,
        storage: {
          app: storage.app.name
        },
        files: {
          items: result.items.length,
          prefixes: result.prefixes.length
        }
      });
    } catch (listError) {
      const errorMessage = listError instanceof Error ? listError.message : 'Unknown error';
      const errorCode = (listError as any)?.code || 'Unknown code';
      
      return NextResponse.json({ 
        error: 'Failed to list files',
        test: 'file_listing',
        details: errorMessage,
        code: errorCode,
        environment: envVars,
        storage: {
          app: storage.app.name
        }
      }, { status: 500 });
    }
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    return NextResponse.json({ 
      error: 'Firebase test failed',
      test: 'general',
      details: errorMessage,
      stack: errorStack
    }, { status: 500 });
  }
} 