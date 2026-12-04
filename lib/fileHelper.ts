import fs from 'fs';
import path from 'path';

export function deleteLocalImage(imageUrl: string | null | undefined) {
  if (imageUrl && imageUrl.startsWith('/')) {
    try {
      const filePath = path.join(process.cwd(), 'public', imageUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error('Failed to delete image file:', error);
    }
  }
}