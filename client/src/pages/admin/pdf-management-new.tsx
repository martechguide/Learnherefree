import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Folder, Plus, Edit, Trash2, ArrowLeft, FileText, Eye, FolderOpen, Upload, FolderPlus } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { EnhancedFileForm } from "@/components/enhanced-file-form";

// Types for the flexible system
interface PdfCategory {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PdfSubCategory {
  id: string;
  title: string;
  description: string | null;
  batchId: string; // Parent category
  createdAt: string;
  updatedAt: string;
}

interface PdfSubSubCategory {
  id: string;
  title: string;
  description: string | null;
  courseId: string; // Parent sub-category
  batchId: string; // Parent category
  createdAt: string;
  updatedAt: string;
}

interface PdfFile {
  id: string;
  title: string;
  description: string | null;
  subjectId: string | null; // Sub-sub-category level
  courseId: string | null; // Sub-category level  
  batchId: string; // Category level
  fileUrl: string;
  embedUrl: string;
  platform: string;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

type ViewLevel = "categories" | "sub-categories" | "sub-sub-categories" | "all-files";

export default function PDFManagementNew() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Navigation states
  const [currentView, setCurrentView] = useState<ViewLevel>("categories");
  const [selectedCategory, setSelectedCategory] = useState<PdfCategory | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<PdfSubCategory | null>(null);
  const [selectedSubSubCategory, setSelectedSubSubCategory] = useState<PdfSubSubCategory | null>(null);

  // Dialog states
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [showSubCategoryDialog, setShowSubCategoryDialog] = useState(false);
  const [showSubSubCategoryDialog, setShowSubSubCategoryDialog] = useState(false);
  const [showFileDialog, setShowFileDialog] = useState(false);

  // Edit states
  const [editingCategory, setEditingCategory] = useState<PdfCategory | null>(null);
  const [editingSubCategory, setEditingSubCategory] = useState<PdfSubCategory | null>(null);
  const [editingSubSubCategory, setEditingSubSubCategory] = useState<PdfSubSubCategory | null>(null);

  // Queries for each level
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<PdfCategory[]>({
    queryKey: ["/api/pdf/batches"],
    enabled: true
  });

  const { data: subCategories = [], isLoading: subCategoriesLoading } = useQuery<PdfSubCategory[]>({
    queryKey: ["/api/pdf/batches", selectedCategory?.id, "courses"],
    enabled: !!selectedCategory && (currentView === "sub-categories" || currentView === "sub-sub-categories" || currentView === "all-files")
  });

  const { data: subSubCategories = [], isLoading: subSubCategoriesLoading } = useQuery<PdfSubSubCategory[]>({
    queryKey: ["/api/pdf/courses", selectedSubCategory?.id, "subjects"],
    enabled: !!selectedSubCategory && (currentView === "sub-sub-categories" || currentView === "all-files")
  });

  // Files at each level
  const { data: categoryFiles = [] } = useQuery<PdfFile[]>({
    queryKey: ["/api/pdf/batches", selectedCategory?.id, "files"],
    enabled: !!selectedCategory && (currentView === "sub-categories" || currentView === "all-files")
  });

  const { data: subCategoryFiles = [] } = useQuery<PdfFile[]>({
    queryKey: ["/api/pdf/courses", selectedSubCategory?.id, "files"],
    enabled: !!selectedSubCategory && (currentView === "sub-sub-categories" || currentView === "all-files")
  });

  const { data: subSubCategoryFiles = [] } = useQuery<PdfFile[]>({
    queryKey: ["/api/pdf/subjects", selectedSubSubCategory?.id, "files"],
    enabled: !!selectedSubSubCategory && currentView === "all-files"
  });

  // Navigation handlers
  const navigateToSubCategories = (category: PdfCategory) => {
    setSelectedCategory(category);
    setCurrentView("sub-categories");
  };

  const navigateToSubSubCategories = (subCategory: PdfSubCategory) => {
    setSelectedSubCategory(subCategory);
    setCurrentView("sub-sub-categories");
  };

  const navigateToAllFiles = (subSubCategory: PdfSubSubCategory) => {
    setSelectedSubSubCategory(subSubCategory);
    setCurrentView("all-files");
  };

  const goBack = () => {
    switch (currentView) {
      case "sub-categories":
        setCurrentView("categories");
        setSelectedCategory(null);
        break;
      case "sub-sub-categories":
        setCurrentView("sub-categories");
        setSelectedSubCategory(null);
        break;
      case "all-files":
        setCurrentView("sub-sub-categories");
        setSelectedSubSubCategory(null);
        break;
    }
  };

  // Create/Edit/Delete mutations for Categories
  const createCategory = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("POST", "/api/pdf/batches", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
      setShowCategoryDialog(false);
      toast({ title: "Success", description: "Category created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create category", variant: "destructive" });
    }
  });

  const createSubCategory = useMutation({
    mutationFn: async (data: { title: string; description: string; batchId: string }) => {
      return await apiRequest("POST", "/api/pdf/courses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", selectedCategory?.id, "courses"] });
      setShowSubCategoryDialog(false);
      toast({ title: "Success", description: "Sub-category created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create sub-category", variant: "destructive" });
    }
  });

  const createSubSubCategory = useMutation({
    mutationFn: async (data: { title: string; description: string; courseId: string; batchId: string }) => {
      return await apiRequest("POST", "/api/pdf/subjects", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", selectedSubCategory?.id, "subjects"] });
      setShowSubSubCategoryDialog(false);
      toast({ title: "Success", description: "Sub-sub-category created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create sub-sub-category", variant: "destructive" });
    }
  });

  // Delete mutations
  const deleteCategory = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf/batches/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
      toast({ title: "Success", description: "Category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete category", variant: "destructive" });
    }
  });

  const deleteSubCategory = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf/courses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", selectedCategory?.id, "courses"] });
      toast({ title: "Success", description: "Sub-category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete sub-category", variant: "destructive" });
    }
  });

  const deleteSubSubCategory = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf/subjects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", selectedSubCategory?.id, "subjects"] });
      toast({ title: "Success", description: "Sub-sub-category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete sub-sub-category", variant: "destructive" });
    }
  });

  // Form components
  const CategoryForm = ({ category, onClose }: { category?: PdfCategory; onClose: () => void }) => {
    const [title, setTitle] = useState(category?.title || "");
    const [description, setDescription] = useState(category?.description || "");

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      createCategory.mutate({ title, description });
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title">Category Name</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter category name"
            required
          />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter category description"
            rows={3}
          />
        </div>
        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createCategory.isPending}>
            {createCategory.isPending ? "Creating..." : "Create Category"}
          </Button>
        </div>
      </form>
    );
  };

  const SubCategoryForm = ({ onClose }: { onClose: () => void }) => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      createSubCategory.mutate({ 
        title, 
        description, 
        batchId: selectedCategory!.id 
      });
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title">Sub-category Name</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter sub-category name"
            required
          />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter sub-category description"
            rows={3}
          />
        </div>
        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createSubCategory.isPending}>
            {createSubCategory.isPending ? "Creating..." : "Create Sub-category"}
          </Button>
        </div>
      </form>
    );
  };

  const SubSubCategoryForm = ({ onClose }: { onClose: () => void }) => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      createSubSubCategory.mutate({ 
        title, 
        description, 
        courseId: selectedSubCategory!.id,
        batchId: selectedCategory!.id
      });
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title">Sub-sub-category Name</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter sub-sub-category name"
            required
          />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter sub-sub-category description"
            rows={3}
          />
        </div>
        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createSubSubCategory.isPending}>
            {createSubSubCategory.isPending ? "Creating..." : "Create Sub-sub-category"}
          </Button>
        </div>
      </form>
    );
  };

  // File upload dialog helper
  const FileUploadDialog = ({ level, title, subjectId }: { level: string; title: string; subjectId: string }) => (
    <Dialog open={showFileDialog} onOpenChange={setShowFileDialog}>
      <DialogTrigger asChild>
        <Button variant="outline" className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
          <Upload className="h-4 w-4 mr-2" />
          Add PDF File
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add PDF File - {title}</DialogTitle>
          <DialogDescription>Upload a PDF file to {level} level</DialogDescription>
        </DialogHeader>
        <EnhancedFileForm 
          batchId={selectedCategory?.id}
          courseId={selectedSubCategory?.id}
          subjectId={subjectId}
          fileType="pdf" 
          onClose={() => {
            setShowFileDialog(false);
            // Invalidate all relevant queries
            queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
            if (selectedCategory) {
              queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", selectedCategory.id, "files"] });
              queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", selectedCategory.id, "courses"] });
            }
            if (selectedSubCategory) {
              queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", selectedSubCategory.id, "files"] });
              queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", selectedSubCategory.id, "subjects"] });
            }
            if (selectedSubSubCategory) {
              queryClient.invalidateQueries({ queryKey: ["/api/pdf/subjects", selectedSubSubCategory.id, "files"] });
            }
          }}
        />
      </DialogContent>
    </Dialog>
  );

  // Render different views
  const renderCategoriesView = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">PDF Categories</h1>
        <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create New Category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Category</DialogTitle>
              <DialogDescription>Create a main category for organizing PDF files</DialogDescription>
            </DialogHeader>
            <CategoryForm onClose={() => setShowCategoryDialog(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category: PdfCategory) => (
          <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <Folder className="h-8 w-8 text-blue-600 mr-3" />
                  <div>
                    <h3 className="font-semibold text-lg">{category.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={(e) => {
                    e.stopPropagation();
                    setEditingCategory(category);
                  }}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={(e) => {
                    e.stopPropagation();
                    deleteCategory.mutate(category.id);
                  }}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Button 
                  onClick={() => navigateToSubCategories(category)}
                  className="w-full bg-blue-100 hover:bg-blue-200 text-blue-800"
                  variant="ghost"
                >
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Open Category
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderSubCategoriesView = () => (
    <div>
      <div className="flex items-center mb-4">
        <Button variant="ghost" onClick={goBack} className="mr-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Categories
        </Button>
        <h2 className="text-xl font-semibold flex items-center">
          <Folder className="h-6 w-6 mr-3 text-blue-600" />
          {selectedCategory?.title} - Sub-categories & Files
        </h2>
      </div>

      <div className="flex gap-2 mb-6">
        <Dialog open={showSubCategoryDialog} onOpenChange={setShowSubCategoryDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <FolderPlus className="h-4 w-4 mr-2" />
              Create Sub-category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Sub-category</DialogTitle>
              <DialogDescription>Create a sub-category in {selectedCategory?.title}</DialogDescription>
            </DialogHeader>
            <SubCategoryForm onClose={() => setShowSubCategoryDialog(false)} />
          </DialogContent>
        </Dialog>
        
        <FileUploadDialog 
          level="Category" 
          title={selectedCategory?.title || ""} 
          subjectId="category-direct"
        />
      </div>

      {/* Files at Category Level */}
      {categoryFiles.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <FileText className="h-5 w-5 mr-2 text-green-600" />
            PDF Files in "{selectedCategory?.title}" Category
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {categoryFiles.map((file: PdfFile) => (
              <Card key={file.id} className="hover:shadow-lg transition-shadow border-green-200">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center flex-1">
                      <FileText className="h-6 w-6 text-green-600 mr-3" />
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{file.title}</h4>
                        <p className="text-xs text-gray-500 mt-1">{file.description}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-600">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      {file.platform}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {file.pageCount || 0} pages
                    </Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Sub-categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subCategories.map((subCategory: PdfSubCategory) => (
          <Card key={subCategory.id} className="hover:shadow-lg transition-shadow cursor-pointer border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <FolderOpen className="h-8 w-8 text-purple-600 mr-3" />
                  <div>
                    <h3 className="font-semibold text-lg">{subCategory.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{subCategory.description}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={(e) => {
                    e.stopPropagation();
                    setEditingSubCategory(subCategory);
                  }}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={(e) => {
                    e.stopPropagation();
                    deleteSubCategory.mutate(subCategory.id);
                  }}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Button 
                  onClick={() => navigateToSubSubCategories(subCategory)}
                  className="w-full bg-purple-100 hover:bg-purple-200 text-purple-800"
                  variant="ghost"
                >
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Open Sub-category
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderSubSubCategoriesView = () => (
    <div>
      <div className="flex items-center mb-4">
        <Button variant="ghost" onClick={goBack} className="mr-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Sub-categories
        </Button>
        <h2 className="text-xl font-semibold flex items-center">
          <Folder className="h-6 w-6 mr-3 text-purple-600" />
          {selectedSubCategory?.title} - Sub-sub-categories & Files
        </h2>
      </div>

      <div className="flex gap-2 mb-6">
        <Dialog open={showSubSubCategoryDialog} onOpenChange={setShowSubSubCategoryDialog}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <FolderPlus className="h-4 w-4 mr-2" />
              Create Sub-sub-category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Sub-sub-category</DialogTitle>
              <DialogDescription>Create a sub-sub-category in {selectedSubCategory?.title}</DialogDescription>
            </DialogHeader>
            <SubSubCategoryForm onClose={() => setShowSubSubCategoryDialog(false)} />
          </DialogContent>
        </Dialog>
        
        <FileUploadDialog 
          level="Sub-category" 
          title={selectedSubCategory?.title || ""} 
          subjectId="sub-category-direct"
        />
      </div>

      {/* Files at Sub-category Level */}
      {subCategoryFiles.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <FileText className="h-5 w-5 mr-2 text-green-600" />
            PDF Files in "{selectedSubCategory?.title}" Sub-category
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {subCategoryFiles.map((file: PdfFile) => (
              <Card key={file.id} className="hover:shadow-lg transition-shadow border-green-200">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center flex-1">
                      <FileText className="h-6 w-6 text-green-600 mr-3" />
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{file.title}</h4>
                        <p className="text-xs text-gray-500 mt-1">{file.description}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-600">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      {file.platform}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {file.pageCount || 0} pages
                    </Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Sub-sub-categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subSubCategories.map((subSubCategory: PdfSubSubCategory) => (
          <Card key={subSubCategory.id} className="hover:shadow-lg transition-shadow cursor-pointer border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <FolderOpen className="h-8 w-8 text-orange-600 mr-3" />
                  <div>
                    <h3 className="font-semibold text-lg">{subSubCategory.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{subSubCategory.description}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={(e) => {
                    e.stopPropagation();
                    setEditingSubSubCategory(subSubCategory);
                  }}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={(e) => {
                    e.stopPropagation();
                    deleteSubSubCategory.mutate(subSubCategory.id);
                  }}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Button 
                  onClick={() => navigateToAllFiles(subSubCategory)}
                  className="w-full bg-orange-100 hover:bg-orange-200 text-orange-800"
                  variant="ghost"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  View Files
                </Button>
                
                <FileUploadDialog 
                  level="Sub-sub-category" 
                  title={subSubCategory.title} 
                  subjectId={subSubCategory.id}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderAllFilesView = () => (
    <div>
      <div className="flex items-center mb-4">
        <Button variant="ghost" onClick={goBack} className="mr-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Sub-sub-categories
        </Button>
        <h2 className="text-xl font-semibold flex items-center">
          <FileText className="h-6 w-6 mr-3 text-orange-600" />
          Files in "{selectedSubSubCategory?.title}"
        </h2>
      </div>

      <div className="mb-6">
        <FileUploadDialog 
          level="Sub-sub-category" 
          title={selectedSubSubCategory?.title || ""} 
          subjectId={selectedSubSubCategory?.id || ""}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subSubCategoryFiles.map((file: PdfFile) => (
          <Card key={file.id} className="hover:shadow-lg transition-shadow border-green-200">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center flex-1">
                  <FileText className="h-6 w-6 text-green-600 mr-3" />
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">{file.title}</h4>
                    <p className="text-xs text-gray-500 mt-1">{file.description}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost">
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-xs">
                  {file.platform}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {file.pageCount || 0} pages
                </Badge>
                <Button size="sm" variant="ghost">
                  <Eye className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // Main render
  return (
    <div className="container mx-auto p-6">
      {currentView === "categories" && renderCategoriesView()}
      {currentView === "sub-categories" && renderSubCategoriesView()}
      {currentView === "sub-sub-categories" && renderSubSubCategoriesView()}
      {currentView === "all-files" && renderAllFilesView()}
    </div>
  );
}