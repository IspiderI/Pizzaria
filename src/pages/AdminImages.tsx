"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Trash2, Edit, PlusCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface CategoryImage {
  id: string;
  category_name: string;
  image_url: string;
}

const AdminImages = () => {
  const [images, setImages] = useState<CategoryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentImage, setCurrentImage] = useState<CategoryImage | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const fetchImages = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('category_images')
      .select('*')
      .order('category_name', { ascending: true });

    if (error) {
      toast.error("Erro ao carregar imagens: " + error.message);
    } else {
      setImages(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    } else {
      setImageFile(null);
    }
  };

  const uploadImage = async (file: File, category: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${category.toLowerCase().replace(/\s/g, '-')}-${Date.now()}.${fileExt}`;
    const filePath = `public/${fileName}`;

    const { data, error } = await supabase.storage
      .from('menu-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      throw error;
    }

    const { data: publicUrlData } = supabase.storage
      .from('menu-images')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  };

  const deleteImageFromStorage = async (imageUrl: string) => {
    const urlParts = imageUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];
    const filePath = `public/${fileName}`;

    const { error } = await supabase.storage
      .from('menu-images')
      .remove([filePath]);

    if (error) {
      console.error("Erro ao excluir imagem do storage:", error.message);
      // Não lançar erro para não bloquear a exclusão do registro do DB
    }
  };

  const handleSubmit = async () => {
    if (!categoryName || (!imageFile && !isEditing)) {
      toast.error("Por favor, preencha o nome da categoria e selecione uma imagem.");
      return;
    }

    setLoading(true);
    try {
      let imageUrl = currentImage?.image_url || '';

      if (imageFile) {
        if (isEditing && currentImage?.image_url) {
          await deleteImageFromStorage(currentImage.image_url);
        }
        imageUrl = await uploadImage(imageFile, categoryName);
      } else if (!isEditing && !imageFile) {
        toast.error("Por favor, selecione uma imagem para adicionar.");
        setLoading(false);
        return;
      }

      if (isEditing && currentImage) {
        const { error } = await supabase
          .from('category_images')
          .update({ category_name: categoryName, image_url: imageUrl })
          .eq('id', currentImage.id);

        if (error) throw error;
        toast.success("Imagem atualizada com sucesso!");
      } else {
        const { error } = await supabase
          .from('category_images')
          .insert({ category_name: categoryName, image_url: imageUrl });

        if (error) throw error;
        toast.success("Imagem adicionada com sucesso!");
      }

      setOpenDialog(false);
      resetForm();
      fetchImages();
    } catch (error: any) {
      toast.error("Erro ao salvar imagem: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (image: CategoryImage) => {
    if (!window.confirm(`Tem certeza que deseja excluir a imagem da categoria "${image.category_name}"?`)) {
      return;
    }

    setLoading(true);
    try {
      await deleteImageFromStorage(image.image_url);

      const { error } = await supabase
        .from('category_images')
        .delete()
        .eq('id', image.id);

      if (error) throw error;
      toast.success("Imagem excluída com sucesso!");
      fetchImages();
    } catch (error: any) {
      toast.error("Erro ao excluir imagem: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const openAddDialog = () => {
    setIsEditing(false);
    setCurrentImage(null);
    resetForm();
    setOpenDialog(true);
  };

  const openEditDialog = (image: CategoryImage) => {
    setIsEditing(true);
    setCurrentImage(image);
    setCategoryName(image.category_name);
    setImageFile(null); // Clear file input for edit
    setOpenDialog(true);
  };

  const resetForm = () => {
    setCategoryName('');
    setImageFile(null);
    setCurrentImage(null);
  };

  return (
    <div className="container mx-auto p-4">
      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold">Gerenciar Imagens de Categorias</CardTitle>
          <Button onClick={openAddDialog} disabled={loading}>
            <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Imagem
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Carregando imagens...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Imagem</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {images.map((image) => (
                  <TableRow key={image.id}>
                    <TableCell className="font-medium">{image.category_name}</TableCell>
                    <TableCell>
                      <img src={image.image_url} alt={image.category_name} className="w-20 h-20 object-cover rounded-md" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => openEditDialog(image)} disabled={loading}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(image)} disabled={loading}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {images.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      Nenhuma imagem de categoria encontrada.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Editar Imagem" : "Adicionar Nova Imagem"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="categoryName" className="text-right">
                Categoria
              </Label>
              <Input
                id="categoryName"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="col-span-3"
                disabled={loading}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="imageFile" className="text-right">
                Arquivo
              </Label>
              <Input
                id="imageFile"
                type="file"
                onChange={handleFileChange}
                className="col-span-3"
                disabled={loading}
              />
            </div>
            {isEditing && currentImage?.image_url && !imageFile && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Imagem Atual</Label>
                <img src={currentImage.image_url} alt="Current" className="w-24 h-24 object-cover rounded-md col-span-3" />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminImages;