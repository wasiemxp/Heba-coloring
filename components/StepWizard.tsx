import React, { useState } from 'react';
import { BookSettings, ArtStyle } from '../types';
import { Camera, Palette, User, ArrowRight, Upload, Paintbrush } from 'lucide-react';

interface StepWizardProps {
  onComplete: (settings: BookSettings) => void;
}

const STYLES: { id: ArtStyle; label: string; description: string }[] = [
  { id: 'ghibli', label: 'Studio Ghibli', description: 'Whimsical, magical, and detailed nature' },
  { id: 'disney', label: 'Disney / Pixar', description: 'Expressive characters and soft curves' },
  { id: 'comic', label: 'Comic Book', description: 'Bold lines, dynamic and heroic' },
  { id: 'kawaii', label: 'Chibi / Kawaii', description: 'Super cute, simple, and big eyes' },
  { id: 'pixel', label: 'Pixel Art', description: 'Retro 8-bit blocky style' },
  { id: 'watercolor', label: 'Watercolor', description: 'Soft, artistic, and dreamy' },
];

const StepWizard: React.FC<StepWizardProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [theme, setTheme] = useState('');
  const [style, setStyle] = useState<ArtStyle>('ghibli');
  const [photo, setPhoto] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && theme) {
      onComplete({ 
        childName: name, 
        theme, 
        style, 
        coverPhoto: photo,
        paperSize: 'a4', // Default
        orientation: 'portrait' // Default
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-xl border-4 border-brand-200">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-comic font-bold text-brand-600 mb-2">Create Your Book!</h2>
        <p className="text-slate-500">Let's set up the magic details.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Child Name Input */}
          <div className="space-y-2 md:col-span-2">
            <label className="flex items-center text-lg font-bold text-slate-700">
              <User className="w-5 h-5 mr-2 text-brand-500" />
              Child's Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 text-lg border-2 border-slate-200 rounded-xl focus:border-brand-500 focus:ring-0 outline-none transition-colors bg-white text-slate-800 placeholder:text-slate-400"
              placeholder="e.g. Heba"
              required
            />
          </div>

          {/* Theme Input */}
          <div className="space-y-2 md:col-span-2">
            <label className="flex items-center text-lg font-bold text-slate-700">
              <Palette className="w-5 h-5 mr-2 text-brand-500" />
              Theme or Adventure
            </label>
            <textarea
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full p-3 text-lg border-2 border-slate-200 rounded-xl focus:border-brand-500 focus:ring-0 outline-none transition-colors resize-none bg-white text-slate-800 placeholder:text-slate-400"
              placeholder="e.g. Space Dinosaurs, Underwater Tea Party. Describe the world!"
              rows={3}
              required
            />
          </div>
        </div>

        {/* Style Selection */}
        <div className="space-y-3">
          <label className="flex items-center text-lg font-bold text-slate-700">
            <Paintbrush className="w-5 h-5 mr-2 text-brand-500" />
            Choose Art Style
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStyle(s.id)}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  style === s.id
                    ? 'border-brand-500 bg-brand-50 shadow-md ring-1 ring-brand-500'
                    : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50'
                }`}
              >
                <div className={`font-bold ${style === s.id ? 'text-brand-700' : 'text-slate-700'}`}>
                  {s.label}
                </div>
                <div className="text-xs text-slate-500 mt-1">{s.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Photo Upload */}
        <div className="space-y-2">
          <label className="flex items-center text-lg font-bold text-slate-700">
            <Camera className="w-5 h-5 mr-2 text-brand-500" />
            Cover Photo (Optional)
          </label>
          <p className="text-sm text-slate-500 mb-2">
            Upload a photo to create a custom character on the cover and inside the book!
          </p>
          <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            {photo ? (
              <div className="relative w-32 h-32 mx-auto">
                <img
                  src={photo}
                  alt="Preview"
                  className="w-full h-full object-cover rounded-full border-4 border-brand-300 shadow-md"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full text-white font-bold opacity-0 hover:opacity-100 transition-opacity">
                  Change
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-slate-400">
                <Upload className="w-8 h-8 mb-2" />
                <span className="font-semibold">Click to upload a photo</span>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold text-xl py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
        >
          Generate Book <ArrowRight className="w-6 h-6" />
        </button>
      </form>
    </div>
  );
};

export default StepWizard;