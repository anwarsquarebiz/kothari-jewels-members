import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    Check,
    ExternalLink,
    Instagram,
    Layers,
    Pencil,
    Plus,
    RefreshCw,
    Save,
    Search,
    Sparkles,
    Trash2,
    Upload,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface Category {
    id: number;
    name: string;
    slug: string;
}

interface ShowcaseProduct {
    id: number;
    title: string;
    slug: string;
    sku: string;
    price: number;
    currency: string;
    formatted_price: string;
    primary_image_url: string | null;
    show_in_landing_rail: boolean;
    rail_position: number;
    show_in_landing_jewellery: boolean;
    jewellery_position: number;
    landing_stones: string[];
    is_landing_feature: boolean;
    landing_feature_bg: string | null;
    categories: Category[];
}

interface StoneOption {
    key: string;
    label: string;
    color: string;
}

interface ColorOption {
    name: string;
    value: string;
}

interface InstagramGlimpse {
    id: number;
    image_url: string;
    caption: string | null;
    instagram_url: string | null;
    position: number;
    is_active: boolean;
}

interface Props {
    railProducts: ShowcaseProduct[];
    jewelleryProducts: ShowcaseProduct[];
    allProducts: ShowcaseProduct[];
    instagramGlimpses: InstagramGlimpse[];
    categories: Category[];
    stoneOptions: StoneOption[];
    featureColorOptions: ColorOption[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/admin/dashboard',
    },
    {
        title: 'Landing Showcase',
        href: '/admin/landing-showcase',
    },
];

export default function LandingShowcaseIndex({
    jewelleryProducts: initialJewellery,
    allProducts,
    instagramGlimpses: initialInstagram,
    categories,
    stoneOptions,
    featureColorOptions,
}: Props) {
    const [activeTab, setActiveTab] = useState<'instagram' | 'jewellery'>('instagram');

    // Instagram Glimpses state
    const [instagramItems, setInstagramItems] = useState<InstagramGlimpse[]>(initialInstagram || []);
    const [isSavingInstagramOrder, setIsSavingInstagramOrder] = useState(false);
    const [isInstaOrderDirty, setIsInstaOrderDirty] = useState(false);
    const [isInstaModalOpen, setIsInstaModalOpen] = useState(false);
    const [editingGlimpse, setEditingGlimpse] = useState<InstagramGlimpse | null>(null);
    const [instaImageFile, setInstaImageFile] = useState<File | null>(null);
    const [instaPreviewUrl, setInstaPreviewUrl] = useState<string | null>(null);
    const [instaCaption, setInstaCaption] = useState('');
    const [instaUrl, setInstaUrl] = useState('');
    const [instaActive, setInstaActive] = useState(true);
    const [fetchFromInstagram, setFetchFromInstagram] = useState(true);
    const [isSubmittingInsta, setIsSubmittingInsta] = useState(false);
    const [syncingGlimpseId, setSyncingGlimpseId] = useState<number | null>(null);

    const isPostOrReelUrl = (url: string | null | undefined) =>
        Boolean(url && /instagram\.com\/(?:[^/]+\/)?(?:p|reel|tv)\/[A-Za-z0-9_-]+/i.test(url));

    useEffect(() => {
        setInstagramItems(initialInstagram || []);
        setIsInstaOrderDirty(false);
    }, [initialInstagram]);

    // Jewellery state
    const [jewelleryItems, setJewelleryItems] = useState<ShowcaseProduct[]>(initialJewellery);
    const [isSavingJewellery, setIsSavingJewellery] = useState(false);

    // Add Modal state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);

    // -------------------------------------------------------------
    // Image resolution helper
    // -------------------------------------------------------------
    const formatImageSrc = (src: string | null) => {
        if (!src) return '/media/brand/placeholder.png';
        if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/')) {
            return src;
        }
        return `/${src}`;
    };

    // -------------------------------------------------------------
    // Instagram Glimpses Actions
    // -------------------------------------------------------------
    const openCreateInstaModal = () => {
        setEditingGlimpse(null);
        setInstaImageFile(null);
        setInstaPreviewUrl(null);
        setInstaCaption('');
        setInstaUrl('');
        setInstaActive(true);
        setFetchFromInstagram(true);
        setIsInstaModalOpen(true);
    };

    const openEditInstaModal = (item: InstagramGlimpse) => {
        setEditingGlimpse(item);
        setInstaImageFile(null);
        setInstaPreviewUrl(formatImageSrc(item.image_url));
        setInstaCaption(item.caption || '');
        setInstaUrl(item.instagram_url || 'https://www.instagram.com/kothari1937official/');
        setInstaActive(item.is_active);
        setFetchFromInstagram(isPostOrReelUrl(item.instagram_url));
        setIsInstaModalOpen(true);
    };

    const handleInstaFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setInstaImageFile(file);
        if (file) {
            setInstaPreviewUrl(URL.createObjectURL(file));
            setFetchFromInstagram(false);
        }
    };

    const handleSaveInstaModal = (e: React.FormEvent) => {
        e.preventDefault();
        const canFetchUrl = isPostOrReelUrl(instaUrl);
        if (!editingGlimpse && !instaImageFile && !canFetchUrl) return;

        setIsSubmittingInsta(true);

        if (editingGlimpse) {
            router.post(
                `/admin/landing-showcase/instagram-glimpses/${editingGlimpse.id}`,
                {
                    _method: 'patch',
                    ...(instaImageFile ? { image: instaImageFile } : {}),
                    caption: instaCaption,
                    instagram_url: instaUrl,
                    is_active: instaActive ? '1' : '0',
                    fetch_from_instagram: !instaImageFile && canFetchUrl && fetchFromInstagram ? '1' : '0',
                },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => setIsInstaModalOpen(false),
                    onFinish: () => setIsSubmittingInsta(false),
                }
            );
        } else {
            router.post(
                '/admin/landing-showcase/instagram-glimpses',
                {
                    ...(instaImageFile ? { image: instaImageFile } : {}),
                    caption: instaCaption,
                    instagram_url: instaUrl,
                    is_active: instaActive ? '1' : '0',
                },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => setIsInstaModalOpen(false),
                    onFinish: () => setIsSubmittingInsta(false),
                }
            );
        }
    };

    const syncImageFromPostUrl = (item: InstagramGlimpse) => {
        if (!isPostOrReelUrl(item.instagram_url)) return;
        setSyncingGlimpseId(item.id);
        router.patch(
            `/admin/landing-showcase/instagram-glimpses/${item.id}`,
            {
                caption: item.caption || '',
                instagram_url: item.instagram_url || '',
                is_active: item.is_active,
                fetch_from_instagram: true,
            },
            {
                preserveScroll: true,
                onFinish: () => setSyncingGlimpseId(null),
            }
        );
    };

    const moveInstagramItem = (index: number, direction: 'up' | 'down') => {
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= instagramItems.length) return;

        const updated = [...instagramItems];
        const [moved] = updated.splice(index, 1);
        updated.splice(targetIndex, 0, moved);

        setInstagramItems(
            updated.map((item, idx) => ({
                ...item,
                position: idx + 1,
            }))
        );
        setIsInstaOrderDirty(true);
    };

    const saveInstagramOrder = () => {
        setIsSavingInstagramOrder(true);
        router.post(
            '/admin/landing-showcase/instagram-glimpses/reorder',
            { ids: instagramItems.map((i) => i.id) },
            {
                preserveScroll: true,
                onSuccess: () => setIsInstaOrderDirty(false),
                onFinish: () => setIsSavingInstagramOrder(false),
            }
        );
    };

    const toggleInstagramActive = (item: InstagramGlimpse) => {
        router.patch(
            `/admin/landing-showcase/instagram-glimpses/${item.id}`,
            {
                caption: item.caption || '',
                instagram_url: item.instagram_url || 'https://www.instagram.com/kothari1937official/',
                is_active: !item.is_active,
            },
            { preserveScroll: true }
        );
    };

    const deleteInstagramItem = (item: InstagramGlimpse) => {
        if (!confirm('Remove this Instagram post from Glimpses of our collection?')) return;
        router.delete(`/admin/landing-showcase/instagram-glimpses/${item.id}`, {
            preserveScroll: true,
        });
    };

    // -------------------------------------------------------------
    // Jewellery Ordering and Customization Actions
    // -------------------------------------------------------------
    const moveJewelleryItem = (index: number, direction: 'up' | 'down') => {
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= jewelleryItems.length) return;

        const updated = [...jewelleryItems];
        const [moved] = updated.splice(index, 1);
        updated.splice(targetIndex, 0, moved);

        const reindexed = updated.map((item, idx) => ({
            ...item,
            jewellery_position: idx + 1,
        }));
        setJewelleryItems(reindexed);
    };

    const removeJewelleryItem = (id: number) => {
        const filtered = jewelleryItems.filter((item) => item.id !== id);
        const reindexed = filtered.map((item, idx) => ({
            ...item,
            jewellery_position: idx + 1,
        }));
        setJewelleryItems(reindexed);
    };

    const toggleStoneForJewelleryItem = (productId: number, stoneKey: string) => {
        setJewelleryItems((prev) =>
            prev.map((item) => {
                if (item.id !== productId) return item;
                const currentStones = item.landing_stones || [];
                const hasStone = currentStones.includes(stoneKey);
                const nextStones = hasStone
                    ? currentStones.filter((s) => s !== stoneKey)
                    : [...currentStones, stoneKey];
                return {
                    ...item,
                    landing_stones: nextStones.length > 0 ? nextStones : ['diamond'],
                };
            })
        );
    };

    const toggleFeatureCard = (productId: number, isFeature: boolean) => {
        setJewelleryItems((prev) =>
            prev.map((item) => {
                if (item.id !== productId) return item;
                return {
                    ...item,
                    is_landing_feature: isFeature,
                    landing_feature_bg: isFeature
                        ? item.landing_feature_bg || featureColorOptions[0].value
                        : null,
                };
            })
        );
    };

    const updateFeatureBg = (productId: number, color: string) => {
        setJewelleryItems((prev) =>
            prev.map((item) => {
                if (item.id !== productId) return item;
                return {
                    ...item,
                    landing_feature_bg: color,
                };
            })
        );
    };

    const saveJewellery = () => {
        setIsSavingJewellery(true);
        const payload = jewelleryItems.map((item, idx) => ({
            id: item.id,
            position: idx + 1,
            landing_stones: item.landing_stones && item.landing_stones.length > 0 ? item.landing_stones : ['diamond'],
            is_landing_feature: Boolean(item.is_landing_feature),
            landing_feature_bg: item.is_landing_feature ? item.landing_feature_bg : null,
        }));

        router.post(
            '/admin/landing-showcase/jewellery',
            { items: payload },
            {
                preserveScroll: true,
                onFinish: () => setIsSavingJewellery(false),
            }
        );
    };

    // -------------------------------------------------------------
    // Add Product Modal Handler (Jewellery Collection)
    // -------------------------------------------------------------
    const openAddModal = () => {
        setSearchQuery('');
        setCategoryFilter('all');
        setSelectedProductIds([]);
        setIsAddModalOpen(true);
    };

    const currentExistingIds = jewelleryItems.map((i) => i.id);

    const filteredAvailableProducts = allProducts.filter((product) => {
        const matchesQuery =
            !searchQuery ||
            product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.sku.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCat =
            categoryFilter === 'all' ||
            product.categories.some((c) => c.id.toString() === categoryFilter);

        return matchesQuery && matchesCat;
    });

    const handleConfirmAddProducts = () => {
        const toAdd = allProducts.filter((p) => selectedProductIds.includes(p.id));
        const newJewellery = [...jewelleryItems];
        toAdd.forEach((product) => {
            if (!newJewellery.some((p) => p.id === product.id)) {
                const titleLower = product.title.toLowerCase();
                const detectedStone = stoneOptions.find((s) => titleLower.includes(s.key))?.key || 'diamond';
                newJewellery.push({
                    ...product,
                    show_in_landing_jewellery: true,
                    jewellery_position: newJewellery.length + 1,
                    landing_stones: [detectedStone],
                    is_landing_feature: false,
                    landing_feature_bg: null,
                });
            }
        });
        setJewelleryItems(newJewellery);

        setIsAddModalOpen(false);
        setSelectedProductIds([]);
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Landing Page Showcase Management" />

            <div className="flex-1 space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-[#2a2526] pb-5 md:flex-row md:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <Sparkles className="size-6 text-[#c9ae7e]" />
                            <h1 className="text-2xl font-semibold tracking-tight text-[#ede7d6]">
                                Landing Page Showcase
                            </h1>
                        </div>
                        <p className="mt-1 text-sm text-[#9b938f]">
                            Select and organize products from your sales inventory to feature dynamically on the boutique landing page.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-md border border-[#c9ae7e]/30 bg-[#1e1b1c] px-4 py-2 text-xs font-medium text-[#c9ae7e] transition hover:border-[#c9ae7e] hover:bg-[#282425]"
                        >
                            <span>Preview Boutique</span>
                            <ExternalLink className="size-3.5" />
                        </a>
                    </div>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'instagram' | 'jewellery')} className="space-y-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <TabsList className="bg-[#1e1b1c] border border-[#2e292a]">
                            <TabsTrigger
                                value="instagram"
                                className="data-[state=active]:bg-[#2c2627] data-[state=active]:text-[#c9ae7e] text-[#b8b0a5]"
                            >
                                <Instagram className="mr-1.5 size-3.5" />
                                Glimpses (Instagram) ({instagramItems.length})
                            </TabsTrigger>
                            <TabsTrigger
                                value="jewellery"
                                className="data-[state=active]:bg-[#2c2627] data-[state=active]:text-[#c9ae7e] text-[#b8b0a5]"
                            >
                                Jewellery Collection Page ({jewelleryItems.length})
                            </TabsTrigger>
                        </TabsList>

                        {activeTab === 'instagram' ? (
                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    onClick={openCreateInstaModal}
                                    className="bg-[#c9ae7e] text-[#141213] hover:bg-[#d8c298] font-medium"
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Add Instagram Post
                                </Button>
                                {isInstaOrderDirty && (
                                    <Button
                                        type="button"
                                        onClick={saveInstagramOrder}
                                        disabled={isSavingInstagramOrder}
                                        className="bg-[#2c2627] text-[#ede7d6] border border-[#c9ae7e]/40 hover:bg-[#383132]"
                                    >
                                        <Save className="mr-1.5 size-4 text-[#c9ae7e]" />
                                        {isSavingInstagramOrder ? 'Saving...' : 'Save Order'}
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    onClick={openAddModal}
                                    className="bg-[#c9ae7e] text-[#141213] hover:bg-[#d8c298] font-medium"
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Add Products to Jewellery
                                </Button>
                                <Button
                                    type="button"
                                    onClick={saveJewellery}
                                    disabled={isSavingJewellery}
                                    className="bg-[#2c2627] text-[#ede7d6] border border-[#c9ae7e]/40 hover:bg-[#383132]"
                                >
                                    <Save className="mr-1.5 size-4 text-[#c9ae7e]" />
                                    {isSavingJewellery ? 'Saving...' : 'Save Showcase Changes'}
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* ============================================================== */}
                    {/* TAB 1: INSTAGRAM GLIMPSES (HOMEPAGE RAIL) */}
                    {/* ============================================================== */}
                    <TabsContent value="instagram" className="space-y-4">
                        <div className="rounded-lg border border-[#2a2526] bg-[#181617] p-4 text-xs text-[#b8b0a5] flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
                            <div>
                                <strong className="text-[#ede7d6]">Glimpses of our collection (Instagram):</strong> Upload Instagram post images and link each card directly to the Instagram post or @kothari1937official profile. Visitors clicking any card on the homepage will be redirected to Instagram.
                            </div>
                            <span className="text-[#c9ae7e] font-mono shrink-0">{instagramItems.length} posts configured</span>
                        </div>

                        {instagramItems.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#3a3435] bg-[#181617]/50 p-12 text-center">
                                <Instagram className="mx-auto size-10 text-[#69615e]" />
                                <h3 className="mt-3 text-lg font-medium text-[#ede7d6]">No Instagram posts uploaded yet</h3>
                                <p className="mt-1 text-sm text-[#9b938f]">
                                    Upload your Instagram post photos to display them inside the "Glimpses of our collection" carousel on the homepage.
                                </p>
                                <Button
                                    type="button"
                                    onClick={openCreateInstaModal}
                                    className="mt-4 bg-[#c9ae7e] text-[#141213] hover:bg-[#d8c298]"
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Add First Instagram Post
                                </Button>
                            </div>
                        ) : (
                            <div className="grid gap-3">
                                {instagramItems.map((item, index) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-lg border border-[#2a2526] bg-[#1b191a] p-3 transition hover:border-[#3d3637]"
                                    >
                                        <div className="flex items-center gap-4 w-full md:w-auto min-w-0">
                                            {/* Reorder Arrows */}
                                            <div className="flex md:flex-col gap-1 items-center justify-center shrink-0">
                                                <button
                                                    type="button"
                                                    disabled={index === 0}
                                                    onClick={() => moveInstagramItem(index, 'up')}
                                                    className="p-1 text-[#8c8480] hover:text-[#ede7d6] disabled:opacity-30 disabled:cursor-not-allowed"
                                                    title="Move Left/Earlier"
                                                >
                                                    <ArrowUp className="size-4" />
                                                </button>
                                                <span className="text-xs font-mono font-medium text-[#c9ae7e] px-1">
                                                    #{index + 1}
                                                </span>
                                                <button
                                                    type="button"
                                                    disabled={index === instagramItems.length - 1}
                                                    onClick={() => moveInstagramItem(index, 'down')}
                                                    className="p-1 text-[#8c8480] hover:text-[#ede7d6] disabled:opacity-30 disabled:cursor-not-allowed"
                                                    title="Move Right/Later"
                                                >
                                                    <ArrowDown className="size-4" />
                                                </button>
                                            </div>

                                            {/* Thumbnail */}
                                            <div className="size-16 rounded-md bg-[#232021] border border-[#332e2f] overflow-hidden flex items-center justify-center shrink-0">
                                                <img
                                                    src={formatImageSrc(item.image_url)}
                                                    alt={item.caption || 'Instagram post'}
                                                    className="size-full object-cover"
                                                />
                                            </div>

                                            {/* Caption & URL */}
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-serif text-base font-medium text-[#ede7d6] truncate">
                                                        {item.caption || 'Untitled Instagram Post'}
                                                    </h4>
                                                    {!item.is_active && (
                                                        <Badge variant="outline" className="text-[10px] border-[#3a3435] text-[#8c8480]">
                                                            Hidden
                                                        </Badge>
                                                    )}
                                                </div>
                                                <a
                                                    href={item.instagram_url || 'https://www.instagram.com/kothari1937official/'}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 mt-0.5 text-xs text-[#c9ae7e] hover:underline truncate max-w-md"
                                                >
                                                    <span>{item.instagram_url || 'https://www.instagram.com/kothari1937official/'}</span>
                                                    <ExternalLink className="size-3 shrink-0" />
                                                </a>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-3 w-full md:w-auto justify-end shrink-0">
                                            <div className="flex items-center gap-2 pr-2">
                                                <span className="text-xs text-[#9b938f]">Visible</span>
                                                <Switch
                                                    checked={item.is_active}
                                                    onCheckedChange={() => toggleInstagramActive(item)}
                                                />
                                            </div>
                                            {isPostOrReelUrl(item.instagram_url) && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    disabled={syncingGlimpseId === item.id}
                                                    onClick={() => syncImageFromPostUrl(item)}
                                                    className="text-emerald-400 hover:bg-emerald-950/40 hover:text-emerald-300"
                                                    title="Fetch thumbnail image directly from Instagram post URL"
                                                >
                                                    <RefreshCw
                                                        className={`size-3.5 mr-1.5 ${
                                                            syncingGlimpseId === item.id ? 'animate-spin' : ''
                                                        }`}
                                                    />
                                                    {syncingGlimpseId === item.id ? 'Syncing...' : 'Sync Image'}
                                                </Button>
                                            )}
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => openEditInstaModal(item)}
                                                className="text-[#c9ae7e] hover:bg-[#2a2425] hover:text-[#e3cca1]"
                                            >
                                                <Pencil className="size-4 mr-1.5" />
                                                Edit
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => deleteInstagramItem(item)}
                                                className="text-[#994747] hover:bg-[#341d1d] hover:text-[#e06666]"
                                            >
                                                <Trash2 className="size-4 mr-1.5" />
                                                Delete
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {isInstaOrderDirty && instagramItems.length > 0 && (
                            <div className="flex justify-end pt-2">
                                <Button
                                    type="button"
                                    onClick={saveInstagramOrder}
                                    disabled={isSavingInstagramOrder}
                                    className="bg-[#c9ae7e] text-[#141213] hover:bg-[#d8c298] font-medium"
                                >
                                    <Save className="mr-1.5 size-4" />
                                    {isSavingInstagramOrder ? 'Saving Order...' : 'Save Order'}
                                </Button>
                            </div>
                        )}
                    </TabsContent>

                    {/* ============================================================== */}
                    {/* TAB 2: JEWELLERY COLLECTION PAGE */}
                    {/* ============================================================== */}
                    <TabsContent value="jewellery" className="space-y-4">
                        <div className="rounded-lg border border-[#2a2526] bg-[#181617] p-4 text-xs text-[#b8b0a5] flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
                            <div>
                                <strong className="text-[#ede7d6]">Jewellery Collection Grid:</strong> Configure each piece displayed on the Jewellery page in a 4-column grid. The first 16 pieces (4 rows) are shown clearly, and any pieces beyond 16 are softly blurred to encourage booking a private boutique appointment.
                            </div>
                            <span className="text-[#c9ae7e] font-mono shrink-0">{jewelleryItems.length} pieces configured</span>
                        </div>

                        {jewelleryItems.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#3a3435] bg-[#181617]/50 p-12 text-center">
                                <Layers className="mx-auto size-10 text-[#69615e]" />
                                <h3 className="mt-3 text-lg font-medium text-[#ede7d6]">No products added to jewellery collection</h3>
                                <p className="mt-1 text-sm text-[#9b938f]">
                                    Click "Add Products to Jewellery" to choose pieces to show in the boutique jewellery catalogue.
                                </p>
                                <Button
                                    type="button"
                                    onClick={openAddModal}
                                    className="mt-4 bg-[#c9ae7e] text-[#141213] hover:bg-[#d8c298]"
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Select Products
                                </Button>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {jewelleryItems.map((item, index) => (
                                    <div
                                        key={item.id}
                                        className="rounded-lg border border-[#2a2526] bg-[#1b191a] p-4 transition hover:border-[#3d3637] space-y-4"
                                    >
                                        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                                            {/* Left: Reorder + Image + Title */}
                                            <div className="flex items-center gap-4 min-w-0">
                                                {/* Reorder Arrows */}
                                                <div className="flex lg:flex-col gap-1 items-center justify-center shrink-0">
                                                    <button
                                                        type="button"
                                                        disabled={index === 0}
                                                        onClick={() => moveJewelleryItem(index, 'up')}
                                                        className="p-1 text-[#8c8480] hover:text-[#ede7d6] disabled:opacity-30 disabled:cursor-not-allowed"
                                                        title="Move Earlier in Grid"
                                                    >
                                                        <ArrowUp className="size-4" />
                                                    </button>
                                                    <span className="text-xs font-mono font-medium text-[#c9ae7e] px-1">
                                                        #{index + 1}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        disabled={index === jewelleryItems.length - 1}
                                                        onClick={() => moveJewelleryItem(index, 'down')}
                                                        className="p-1 text-[#8c8480] hover:text-[#ede7d6] disabled:opacity-30 disabled:cursor-not-allowed"
                                                        title="Move Later in Grid"
                                                    >
                                                        <ArrowDown className="size-4" />
                                                    </button>
                                                </div>

                                                {/* Thumbnail */}
                                                <div
                                                    className="size-20 rounded-md border border-[#332e2f] overflow-hidden flex items-center justify-center shrink-0 relative"
                                                    style={{
                                                        background: item.is_landing_feature && item.landing_feature_bg
                                                            ? item.landing_feature_bg
                                                            : '#232021',
                                                    }}
                                                >
                                                    <img
                                                        src={formatImageSrc(item.primary_image_url)}
                                                        alt={item.title}
                                                        className="size-full object-contain p-2"
                                                    />
                                                    {item.is_landing_feature && (
                                                        <span className="absolute bottom-1 right-1 text-[9px] font-bold uppercase tracking-wider bg-[#c9ae7e] text-[#141213] px-1 rounded">
                                                            2x2
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Title & info */}
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="font-serif text-base font-medium text-[#ede7d6] truncate">
                                                            {item.title}
                                                        </h4>
                                                        {item.is_landing_feature && (
                                                            <Badge className="bg-[#c9ae7e]/20 text-[#c9ae7e] border border-[#c9ae7e]/40 text-[10px]">
                                                                Spotlight Card
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#9b938f]">
                                                        <span className="font-mono">{item.sku}</span>
                                                        <span>•</span>
                                                        <span className="text-[#c9ae7e] font-medium">{item.formatted_price}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right: Quick Remove */}
                                            <div className="flex items-center gap-2 shrink-0">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeJewelleryItem(item.id)}
                                                    className="text-[#994747] hover:bg-[#341d1d] hover:text-[#e06666]"
                                                >
                                                    <Trash2 className="size-4 mr-1.5" />
                                                    Remove
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Configuration Row: Stones + 2x2 Feature */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#252122] text-xs">
                                            {/* Stone categories */}
                                            <div className="space-y-1.5">
                                                <Label className="text-xs text-[#b8b0a5] font-medium">
                                                    Filter Stones (determines stone tabs filter)
                                                </Label>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {stoneOptions.map((st) => {
                                                        const isSelected = (item.landing_stones || []).includes(st.key);
                                                        return (
                                                            <button
                                                                key={st.key}
                                                                type="button"
                                                                onClick={() => toggleStoneForJewelleryItem(item.id, st.key)}
                                                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition text-xs ${isSelected
                                                                    ? 'bg-[#292425] border-[#c9ae7e] text-[#ede7d6]'
                                                                    : 'bg-[#181617] border-[#312b2c] text-[#7d7572] hover:border-[#4d4446]'
                                                                    }`}
                                                            >
                                                                <span
                                                                    className="size-2 rounded-full border border-black/30"
                                                                    style={{ background: st.color }}
                                                                />
                                                                <span>{st.label}</span>
                                                                {isSelected && <Check className="size-3 text-[#c9ae7e]" />}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* Feature Spotlight Card Switch & Color */}
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between">
                                                    <Label htmlFor={`feature-${item.id}`} className="text-xs text-[#b8b0a5] font-medium cursor-pointer">
                                                        Spotlight Large Feature Card (2x2 Grid)
                                                    </Label>
                                                    <Switch
                                                        id={`feature-${item.id}`}
                                                        checked={item.is_landing_feature}
                                                        onCheckedChange={(checked) => toggleFeatureCard(item.id, checked)}
                                                    />
                                                </div>

                                                {item.is_landing_feature && (
                                                    <div className="flex items-center gap-2 pt-1">
                                                        <span className="text-[11px] text-[#8a827d]">Tile Color:</span>
                                                        <div className="flex items-center gap-1.5">
                                                            {featureColorOptions.map((opt) => (
                                                                <button
                                                                    key={opt.value}
                                                                    type="button"
                                                                    onClick={() => updateFeatureBg(item.id, opt.value)}
                                                                    className={`size-6 rounded-md border transition flex items-center justify-center ${item.landing_feature_bg === opt.value
                                                                        ? 'border-[#c9ae7e] ring-1 ring-[#c9ae7e]'
                                                                        : 'border-[#332e2f] hover:border-[#554c4e]'
                                                                        }`}
                                                                    style={{ background: opt.value }}
                                                                    title={opt.name}
                                                                >
                                                                    {item.landing_feature_bg === opt.value && (
                                                                        <Check className="size-3 text-white drop-shadow" />
                                                                    )}
                                                                </button>
                                                            ))}
                                                        </div>
                                                        <Input
                                                            type="text"
                                                            value={item.landing_feature_bg || ''}
                                                            onChange={(e) => updateFeatureBg(item.id, e.target.value)}
                                                            placeholder="#540C1F"
                                                            className="h-7 w-24 text-xs font-mono bg-[#141213] border-[#312b2c] text-[#ede7d6]"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {jewelleryItems.length > 0 && (
                            <div className="flex justify-end pt-2">
                                <Button
                                    type="button"
                                    onClick={saveJewellery}
                                    disabled={isSavingJewellery}
                                    className="bg-[#c9ae7e] text-[#141213] hover:bg-[#d8c298] font-medium"
                                >
                                    <Save className="mr-1.5 size-4" />
                                    {isSavingJewellery ? 'Saving Changes...' : 'Save Jewellery Showcase'}
                                </Button>
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>

            {/* ============================================================== */}
            {/* ADD / EDIT INSTAGRAM POST MODAL */}
            {/* ============================================================== */}
            <Dialog open={isInstaModalOpen} onOpenChange={setIsInstaModalOpen}>
                <DialogContent className="max-w-lg bg-[#181617] border-[#2e292a] text-[#ede7d6]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-serif text-[#ede7d6]">
                            {editingGlimpse ? 'Edit Instagram Post' : 'Add Instagram Post'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#9b938f]">
                            Upload a post image and link it to Instagram for the "Glimpses of our collection" section.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSaveInstaModal} className="space-y-4 pt-2">
                        {/* Instagram URL */}
                        <div className="space-y-1.5">
                            <Label htmlFor="insta-url" className="text-xs text-[#b8b0a5]">
                                Instagram Post / Reel URL
                            </Label>
                            <Input
                                id="insta-url"
                                type="url"
                                value={instaUrl}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setInstaUrl(val);
                                    if (isPostOrReelUrl(val) && !instaImageFile) {
                                        setFetchFromInstagram(true);
                                    }
                                }}
                                placeholder="https://www.instagram.com/p/De9fFTtiPnD/"
                                className="bg-[#1e1b1c] border-[#312b2c] text-[#ede7d6] placeholder:text-[#6a625f]"
                            />
                            <p className="text-[11px] text-[#8c8480]">
                                Paste an Instagram post or reel URL — its image will be fetched automatically if you don&apos;t upload a custom file.
                            </p>
                        </div>

                        {/* Image upload */}
                        <div className="space-y-2">
                            <Label htmlFor="insta-image" className="text-xs text-[#b8b0a5]">
                                Custom Image {isPostOrReelUrl(instaUrl) || editingGlimpse ? '(optional — auto-fetched from URL)' : '*'}
                            </Label>
                            <div className="flex items-center gap-4">
                                <div className="size-20 rounded-md border border-[#332e2f] bg-[#232021] overflow-hidden flex items-center justify-center shrink-0">
                                    {instaPreviewUrl ? (
                                        <img
                                            src={instaPreviewUrl}
                                            alt="Preview"
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <Instagram className="size-6 text-[#69615e]" />
                                    )}
                                </div>
                                <label
                                    htmlFor="insta-image"
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#3a3435] bg-[#1e1b1c] px-3.5 py-2 text-xs font-medium text-[#ede7d6] transition hover:border-[#c9ae7e] hover:text-[#c9ae7e]"
                                >
                                    <Upload className="size-3.5" />
                                    <span>{instaPreviewUrl ? 'Replace Image' : 'Upload Image'}</span>
                                    <input
                                        id="insta-image"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleInstaFileChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                        {editingGlimpse && !instaImageFile && isPostOrReelUrl(instaUrl) && (
                            <div className="flex items-center justify-between rounded-md border border-[#c9ae7e]/25 bg-[#201c18] px-3 py-2.5">
                                <Label htmlFor="insta-fetch" className="text-xs text-[#ede7d6] cursor-pointer">
                                    Fetch image from Instagram Post URL
                                </Label>
                                <Switch
                                    id="insta-fetch"
                                    checked={fetchFromInstagram}
                                    onCheckedChange={setFetchFromInstagram}
                                />
                            </div>
                        )}

                        {/* Caption */}
                        <div className="space-y-1.5">
                            <Label htmlFor="insta-caption" className="text-xs text-[#b8b0a5]">
                                Caption / Label (optional — auto-filled if left blank)
                            </Label>
                            <Input
                                id="insta-caption"
                                type="text"
                                value={instaCaption}
                                onChange={(e) => setInstaCaption(e.target.value)}
                                placeholder="e.g. Emerald & Diamond Wave Choker"
                                className="bg-[#1e1b1c] border-[#312b2c] text-[#ede7d6] placeholder:text-[#6a625f]"
                            />
                        </div>

                        {/* Visible Switch */}
                        <div className="flex items-center justify-between rounded-md border border-[#2a2526] bg-[#141213] px-3 py-2.5">
                            <Label htmlFor="insta-active" className="text-xs text-[#b8b0a5] cursor-pointer">
                                Visible on Landing Page
                            </Label>
                            <Switch
                                id="insta-active"
                                checked={instaActive}
                                onCheckedChange={setInstaActive}
                            />
                        </div>

                        <DialogFooter className="border-t border-[#2a2526] pt-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsInstaModalOpen(false)}
                                className="border-[#332e2f] bg-transparent text-[#b8b0a5] hover:bg-[#232021]"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    isSubmittingInsta ||
                                    (!editingGlimpse && !instaImageFile && !isPostOrReelUrl(instaUrl))
                                }
                                className="bg-[#c9ae7e] text-[#141213] hover:bg-[#d8c298] font-medium"
                            >
                                {isSubmittingInsta
                                    ? 'Fetching & Saving...'
                                    : editingGlimpse
                                        ? 'Update Post'
                                        : 'Add Post'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* ============================================================== */}
            {/* ADD PRODUCT MODAL (JEWELLERY COLLECTION) */}
            {/* ============================================================== */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="max-w-3xl bg-[#181617] border-[#2e292a] text-[#ede7d6] max-h-[85vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-serif text-[#ede7d6]">
                            Add Products to Jewellery Collection
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#9b938f]">
                            Select active products from your inventory to include in this section.
                        </DialogDescription>
                    </DialogHeader>

                    {/* Search & Filter */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-2.5 size-4 text-[#736a67]" />
                            <Input
                                type="text"
                                placeholder="Search by title or SKU..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 bg-[#1e1b1c] border-[#312b2c] text-[#ede7d6] placeholder:text-[#6a625f]"
                            />
                        </div>
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="w-full sm:w-48 bg-[#1e1b1c] border-[#312b2c] text-[#ede7d6]">
                                <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1e1b1c] border-[#312b2c] text-[#ede7d6]">
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories.map((c) => (
                                    <SelectItem key={c.id} value={c.id.toString()}>
                                        {c.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Product List */}
                    <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[50vh] scrollbar-thin">
                        {filteredAvailableProducts.length === 0 ? (
                            <div className="py-12 text-center text-sm text-[#736a67]">
                                No products found matching your search.
                            </div>
                        ) : (
                            filteredAvailableProducts.map((product) => {
                                const isAlreadyIn = currentExistingIds.includes(product.id);
                                const isSelected = selectedProductIds.includes(product.id);

                                return (
                                    <div
                                        key={product.id}
                                        onClick={() => {
                                            if (isAlreadyIn) return;
                                            setSelectedProductIds((prev) =>
                                                isSelected
                                                    ? prev.filter((id) => id !== product.id)
                                                    : [...prev, product.id]
                                            );
                                        }}
                                        className={`flex items-center justify-between p-3 rounded-lg border transition cursor-pointer ${isAlreadyIn
                                            ? 'opacity-50 bg-[#141213] border-[#221e1f] cursor-not-allowed'
                                            : isSelected
                                                ? 'bg-[#262021] border-[#c9ae7e]'
                                                : 'bg-[#1b191a] border-[#2a2526] hover:border-[#3d3637]'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <Checkbox
                                                checked={isAlreadyIn || isSelected}
                                                disabled={isAlreadyIn}
                                                onCheckedChange={() => {
                                                    if (isAlreadyIn) return;
                                                    setSelectedProductIds((prev) =>
                                                        isSelected
                                                            ? prev.filter((id) => id !== product.id)
                                                            : [...prev, product.id]
                                                    );
                                                }}
                                            />
                                            <div className="size-12 rounded bg-[#232021] border border-[#332e2f] overflow-hidden flex items-center justify-center shrink-0">
                                                <img
                                                    src={formatImageSrc(product.primary_image_url)}
                                                    alt={product.title}
                                                    className="size-full object-contain p-1"
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-[#ede7d6] truncate font-serif">
                                                    {product.title}
                                                </p>
                                                <div className="flex items-center gap-2 text-xs text-[#8c8480]">
                                                    <span className="font-mono">{product.sku}</span>
                                                    <span>•</span>
                                                    <span className="text-[#c9ae7e]">{product.formatted_price}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {isAlreadyIn && (
                                            <Badge variant="outline" className="text-[10px] border-[#3a3435] text-[#736a67]">
                                                Already Added
                                            </Badge>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <DialogFooter className="flex items-center justify-between gap-3 border-t border-[#2a2526] pt-3">
                        <span className="text-xs text-[#8c8480]">
                            {selectedProductIds.length} product(s) selected
                        </span>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAddModalOpen(false)}
                                className="border-[#332e2f] bg-transparent text-[#b8b0a5] hover:bg-[#232021]"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                onClick={handleConfirmAddProducts}
                                disabled={selectedProductIds.length === 0}
                                className="bg-[#c9ae7e] text-[#141213] hover:bg-[#d8c298] font-medium"
                            >
                                Add {selectedProductIds.length > 0 ? `(${selectedProductIds.length})` : ''} to Jewellery
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppSidebarLayout>
    );
}

