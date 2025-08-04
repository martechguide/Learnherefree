import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Folder, 
  FolderOpen, 
  FileText, 
  ArrowLeft,
  Upload
} from "lucide-react";
import { EnhancedFileForm } from "@/components/enhanced-file-form";

// Type definitions for PPT management
interface PptCategory {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PptSubCategory {
  id: string;
  title: string;
  description: string | null;
  batchId: string; // Parent category
  createdAt: string;
  updatedAt: string;
}

interface PptSubSubCategory {
  id: string;
  title: string;
  description: string | null;
  courseId: string; // Parent sub-category
  batchId: string; // Parent category
  createdAt: string;
  updatedAt: string;
}

interface PptFile {
  id: string;
  title: string;
  description: string | null;
  subjectId: string | null; // Sub-sub-category level
  courseId: string | null; // Sub-category level  
  batchId: string; // Category level
  fileUrl: string;
  embedUrl: string;
  platform: string;
  slideCount: number;
  createdAt: string;
  updatedAt: string;
}

type ViewLevel = "categories" | "sub-categories" | "sub-sub-categories" | "all-files";

export default function PPTManagementNew() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Navigation states
  const [currentView, setCurrentView] = useState<ViewLevel>("categories");
  const [selectedCategory, setSelectedCategory] = useState<PptCategory | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<PptSubCategory | null>(null);
  const [selectedSubSubCategory, setSelectedSubSubCategory] = useState<PptSubSubCategory | null>(null);

  // Dialog states
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [showSubCategoryDialog, setShowSubCategoryDialog] = useState(false);
  const [showSubSubCategoryDialog, setShowSubSubCategoryDialog] = useState(false);
  const [showFileDialog, setShowFileDialog] = useState(false);

  // Edit states
  const [editingCategory, setEditingCategory] = useState<PptCategory | null>(null);
  const [editingSubCategory, setEditingSubCategory] = useState<PptSubCategory | null>(null);
  const [editingSubSubCategory, setEditingSubSubCategory] = useState<PptSubSubCategory | null>(null);

  // Queries for each level
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<PptCategory[]>({
    queryKey: ["/api/ppt/batches"],
    enabled: true
  });

  const { data: subCategories = [], isLoading: subCategoriesLoading } = useQuery<PptSubCategory[]>({
    queryKey: ["/api/ppt/batches", selectedCategory?.id, "courses"],
    enabled: !!selectedCategory && (currentView === "sub-categories" || currentView === "sub-sub-categories" || currentView === "all-files")
  });

  const { data: subSubCategories = [], isLoading: subSubCategoriesLoading } = useQuery<PptSubSubCategory[]>({
    queryKey: ["/api/ppt/courses", selectedSubCategory?.id, "subjects"],
    enabled: !!selectedSubCategory && (currentView === "sub-sub-categories" || currentView === "all-files")
  });

  // Files at each level
  const { data: categoryFiles = [] } = useQuery<PptFile[]>({
    queryKey: ["/api/ppt/batches", selectedCategory?.id, "files"],
    enabled: !!selectedCategory && (currentView === "sub-categories" || currentView === "all-files")
  });

  const { data: subCategoryFiles = [] } = useQuery<PptFile[]>({
    queryKey: ["/api/ppt/courses", selectedSubCategory?.id, "files"],
    enabled: !!selectedSubCategory && (currentView === "sub-sub-categories" || currentView === "all-files")
  });

  const { data: subSubCategoryFiles = [] } = useQuery<PptFile[]>({
    queryKey: ["/api/ppt/subjects", selectedSubSubCategory?.id, "files"],
    enabled: !!selectedSubSubCategory && currentView === "all-files"
  });

  // Navigation handlers
  const navigateToSubCategories = (category: PptCategory) => {
    setSelectedCategory(category);
    setCurrentView("sub-categories");
  };

  const navigateToSubSubCategories = (subCategory: PptSubCategory) => {
    setSelectedSubCategory(subCategory);
    setCurrentView("sub-sub-categories");
  };

  const navigateToAllFiles = (subSubCategory: PptSubSubCategory) => {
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

  // Mutation handlers
  const createCategory = useMutation({
    mutationFn: (data: { title: string; description: string }) =>
      apiRequest("/api/ppt/batches", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches"] });
      setShowCategoryDialog(false);
      toast({ title: "Success", description: "Category created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create category", variant: "destructive" });
    }
  });

  const createSubCategory = useMutation({
    mutationFn: (data: { title: string; description: string; batchId: string }) =>
      apiRequest("/api/ppt/courses", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches", selectedCategory?.id, "courses"] });
      setShowSubCategoryDialog(false);
      toast({ title: "Success", description: "Sub-category created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create sub-category", variant: "destructive" });
    }
  });

  const createSubSubCategory = useMutation({
    mutationFn: (data: { title: string; description: string; courseId: string; batchId: string }) =>
      apiRequest("/api/ppt/subjects", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/courses", selectedSubCategory?.id, "subjects"] });
      setShowSubSubCategoryDialog(false);
      toast({ title: "Success", description: "Sub-sub-category created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create sub-sub-category", variant: "destructive" });
    }
  });

  const deleteCategory = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/ppt/batches/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches"] });
      toast({ title: "Success", description: "Category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete category", variant: "destructive" });
    }
  });

  const deleteSubCategory = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/ppt/courses/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches", selectedCategory?.id, "courses"] });
      toast({ title: "Success", description: "Sub-category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete sub-category", variant: "destructive" });
    }
  });

  const deleteSubSubCategory = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/ppt/subjects/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/courses", selectedSubCategory?.id, "subjects"] });
      toast({ title: "Success", description: "Sub-sub-category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete sub-sub-category", variant: "destructive" });
    }
  });

  // Form components
  const CategoryForm = ({ onClose }: { onClose: () => void }) => {
    const [title, setTitle] = useState(editingCategory?.title || "");
    const [description, setDescription] = useState(editingCategory?.description || "");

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
            placeholder="e.g., Business Presentations"
            required
          />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this category..."
          />
        </div>
        <div className="flex justify-end gap-2">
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
      if (!selectedCategory) return;
      createSubCategory.mutate({ 
        title, 
        description, 
        batchId: selectedCategory.id 
      });
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title">Sub-Category Name</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Marketing Presentations"
            required
          />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this sub-category..."
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createSubCategory.isPending}>
            {createSubCategory.isPending ? "Creating..." : "Create Sub-Category"}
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
      if (!selectedSubCategory || !selectedCategory) return;
      createSubSubCategory.mutate({ 
        title, 
        description, 
        courseId: selectedSubCategory.id,
        batchId: selectedCategory.id 
      });
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title">Sub-Sub-Category Name</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Sales Presentations"
            required
          />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this sub-sub-category..."
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createSubSubCategory.isPending}>
            {createSubSubCategory.isPending ? "Creating..." : "Create Sub-Sub-Category"}
          </Button>
        </div>
      </form>
    );
  };

  // File upload dialog
  const FileUploadDialog = () => {
    // Determine the correct subjectId based on current context
    let subjectId = "category-direct"; // Default for category level uploads
    
    if (currentView === "sub-sub-categories" && selectedSubSubCategory) {
      subjectId = selectedSubSubCategory.id; // Upload to specific sub-sub-category
    } else if (currentView === "sub-categories" && selectedSubCategory) {
      subjectId = "course-direct"; // Upload to sub-category level
    }

    return (
      <Dialog open={showFileDialog} onOpenChange={setShowFileDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload PPT File</DialogTitle>
            <DialogDescription>
              Upload a presentation file to {currentView === "categories" ? "this category" : 
              currentView === "sub-categories" ? "this sub-category" : "this sub-sub-category"}
            </DialogDescription>
          </DialogHeader>
          <EnhancedFileForm 
            batchId={selectedCategory?.id}
            courseId={selectedSubCategory?.id}
            subjectId={subjectId}
            fileType="ppt" 
            onClose={() => {
              setShowFileDialog(false);
              // Invalidate all relevant queries
              queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches"] });
              if (selectedCategory) {
                queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches", selectedCategory.id, "files"] });
                queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches", selectedCategory.id, "courses"] });
              }
              if (selectedSubCategory) {
                queryClient.invalidateQueries({ queryKey: ["/api/ppt/courses", selectedSubCategory.id, "files"] });
                queryClient.invalidateQueries({ queryKey: ["/api/ppt/courses", selectedSubCategory.id, "subjects"] });
              }
              if (selectedSubSubCategory) {
                queryClient.invalidateQueries({ queryKey: ["/api/ppt/subjects", selectedSubSubCategory.id, "files"] });
              }
            }}
          />
        </DialogContent>
      </Dialog>
    );
  };

  // Render different views
  const renderCategoriesView = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">PPT Categories</h1>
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
              <DialogDescription>Create a main category for organizing PPT files</DialogDescription>
            </DialogHeader>
            <CategoryForm onClose={() => setShowCategoryDialog(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category: PptCategory) => (
          <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <Folder className="h-8 w-8 text-orange-600 mr-3" />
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
                  className="w-full bg-orange-100 hover:bg-orange-200 text-orange-800"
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
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" onClick={goBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Categories
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">
            {selectedCategory?.title} - Sub-Categories
          </h1>
          <p className="text-gray-600">{selectedCategory?.description}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowFileDialog(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Upload File
          </Button>
          <Dialog open={showSubCategoryDialog} onOpenChange={setShowSubCategoryDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Sub-Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Sub-Category</DialogTitle>
                <DialogDescription>Create a sub-category under {selectedCategory?.title}</DialogDescription>
              </DialogHeader>
              <SubCategoryForm onClose={() => setShowSubCategoryDialog(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Category Files */}
      {categoryFiles.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">Files in this Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryFiles.map((file: PptFile) => (
              <Card key={file.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center">
                      <FileText className="h-6 w-6 text-orange-600 mr-3" />
                      <div>
                        <h4 className="font-semibold">{file.title}</h4>
                        <p className="text-sm text-gray-600">{file.platform}</p>
                        <p className="text-xs text-gray-500">{file.slideCount} slides</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Sub-Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subCategories.map((subCategory: PptSubCategory) => (
          <Card key={subCategory.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <Folder className="h-8 w-8 text-green-600 mr-3" />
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
                  className="w-full bg-green-100 hover:bg-green-200 text-green-800"
                  variant="ghost"
                >
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Open Sub-Category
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
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" onClick={goBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Sub-Categories
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">
            {selectedSubCategory?.title} - Sub-Sub-Categories
          </h1>
          <p className="text-gray-600">{selectedSubCategory?.description}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowFileDialog(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Upload File
          </Button>
          <Dialog open={showSubSubCategoryDialog} onOpenChange={setShowSubSubCategoryDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Sub-Sub-Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Sub-Sub-Category</DialogTitle>
                <DialogDescription>Create a sub-sub-category under {selectedSubCategory?.title}</DialogDescription>
              </DialogHeader>
              <SubSubCategoryForm onClose={() => setShowSubSubCategoryDialog(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Sub-Category Files */}
      {subCategoryFiles.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">Files in this Sub-Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subCategoryFiles.map((file: PptFile) => (
              <Card key={file.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center">
                      <FileText className="h-6 w-6 text-orange-600 mr-3" />
                      <div>
                        <h4 className="font-semibold">{file.title}</h4>
                        <p className="text-sm text-gray-600">{file.platform}</p>
                        <p className="text-xs text-gray-500">{file.slideCount} slides</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Sub-Sub-Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subSubCategories.map((subSubCategory: PptSubSubCategory) => (
          <Card key={subSubCategory.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <Folder className="h-8 w-8 text-purple-600 mr-3" />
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
                  className="w-full bg-purple-100 hover:bg-purple-200 text-purple-800"
                  variant="ghost"
                >
                  <FolderOpen className="h-4 w-4 mr-2" />
                  View Files
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderAllFilesView = () => (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" onClick={goBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Sub-Sub-Categories
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">
            {selectedSubSubCategory?.title} - Files
          </h1>
          <p className="text-gray-600">{selectedSubSubCategory?.description}</p>
        </div>
        <Button onClick={() => setShowFileDialog(true)}>
          <Upload className="h-4 w-4 mr-2" />
          Upload File
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subSubCategoryFiles.map((file: PptFile) => (
          <Card key={file.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center">
                  <FileText className="h-6 w-6 text-orange-600 mr-3" />
                  <div>
                    <h4 className="font-semibold">{file.title}</h4>
                    <p className="text-sm text-gray-600">{file.platform}</p>
                    <p className="text-xs text-gray-500">{file.slideCount} slides</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // Loading states
  if (categoriesLoading) {
    return <div className="p-6">Loading categories...</div>;
  }

  return (
    <div className="space-y-6">
      {currentView === "categories" && renderCategoriesView()}
      {currentView === "sub-categories" && renderSubCategoriesView()}
      {currentView === "sub-sub-categories" && renderSubSubCategoriesView()}
      {currentView === "all-files" && renderAllFilesView()}
      
      <FileUploadDialog />
    </div>
  );
}