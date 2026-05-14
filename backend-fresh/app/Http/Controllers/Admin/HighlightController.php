<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Highlight;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class HighlightController extends Controller
{
    /** Public — landing page */
    public function public(): JsonResponse
    {
        $highlights = Highlight::with('author:id,full_name')
            ->where('is_active', true)
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderByDesc('published_at')
            ->limit(12)
            ->get();

        return response()->json(['data' => $highlights]);
    }

    /** Admin — all records */
    public function index(): JsonResponse
    {
        $highlights = Highlight::with('author:id,full_name')
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['data' => $highlights]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'required|string',
            'category'    => 'required|in:highlight,news,event',
            'content'     => 'nullable|string',
            'icon'        => 'nullable|string|max:50',
            'color'       => 'nullable|string|max:20',
            'sort_order'  => 'nullable|integer',
            'is_featured' => 'nullable|boolean',
            'image'       => 'nullable|image|max:4096',
        ]);

        $imageUrl = null;
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('highlights', 'public');
            $imageUrl = Storage::url($path);
        }

        $highlight = Highlight::create([
            'title'        => $request->title,
            'category'     => $request->category ?? 'highlight',
            'description'  => $request->description,
            'content'      => $request->content,
            'icon'         => $request->icon ?? 'star',
            'color'        => $request->color ?? '#2563EB',
            'image_url'    => $imageUrl,
            'is_active'    => true,
            'is_featured'  => $request->boolean('is_featured'),
            'sort_order'   => $request->sort_order ?? 0,
            'published_at' => now(),
            'created_by'   => $request->user()->id,
        ]);

        return response()->json(['data' => $highlight->load('author:id,full_name'), 'message' => 'Created'], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $highlight = Highlight::findOrFail($id);

        $request->validate([
            'title'       => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'category'    => 'sometimes|required|in:highlight,news,event',
            'content'     => 'nullable|string',
            'icon'        => 'nullable|string|max:50',
            'color'       => 'nullable|string|max:20',
            'sort_order'  => 'nullable|integer',
            'is_featured' => 'nullable|boolean',
            'image'       => 'nullable|image|max:4096',
        ]);

        $data = $request->except(['image', '_method']);

        if ($request->hasFile('image')) {
            // Remove old image
            if ($highlight->image_url) {
                $old = str_replace('/storage/', '', $highlight->image_url);
                Storage::disk('public')->delete($old);
            }
            $path = $request->file('image')->store('highlights', 'public');
            $data['image_url'] = Storage::url($path);
        }

        $highlight->update($data);

        return response()->json(['data' => $highlight->load('author:id,full_name'), 'message' => 'Updated']);
    }

    public function destroy(int $id): JsonResponse
    {
        $highlight = Highlight::findOrFail($id);
        if ($highlight->image_url) {
            $old = str_replace('/storage/', '', $highlight->image_url);
            Storage::disk('public')->delete($old);
        }
        $highlight->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function toggleActive(int $id): JsonResponse
    {
        $highlight = Highlight::findOrFail($id);
        $highlight->update(['is_active' => !$highlight->is_active]);
        return response()->json(['data' => $highlight, 'message' => 'Toggled']);
    }
}
