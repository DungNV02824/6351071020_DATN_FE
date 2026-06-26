
import * as z from 'zod';

export const dentalUploadSchema = z.object({
  'lateral-skull': z.any().refine((file) => file, "Vui lòng tải phim sọ nghiêng"),
  'panorama': z.any().refine((file) => file, "Vui lòng tải phim Panorama"),
  'upper-jaw': z.any().optional(),
  'lower-jaw': z.any().optional(),
});

export type DentalUploadData = z.infer<typeof dentalUploadSchema>;