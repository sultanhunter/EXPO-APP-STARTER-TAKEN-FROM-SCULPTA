import { Directory, File, Paths } from "expo-file-system";
import React, { useEffect, useMemo, useState } from "react";
import { Image, ImageSourcePropType, ImageStyle, View } from "react-native";
import { ThemedText } from "./ThemedText";

interface ImageAspectRatioViewProps {
  imageSource: ImageSourcePropType;
  onDimensionsCalculated?: (height: number, aspectRatio: number) => void;
  placeholderAspectRatio?: number; // Aspect ratio for placeholder (width/height)
  defaultWidth?: number; // Default width to use until parent width is calculated
}

// Cache directory for images
const CACHE_DIR = new Directory(Paths.cache, "image-cache");

// Helper function to generate cache key from URL
const getCacheKey = (url: string): string => {
  // Use the full URL as cache key - it's already unique
  // Just make it filesystem-safe by replacing special characters
  return url.replace(/[^a-z0-9.]/gi, "_");
};

// Helper function to get cached image file
const getCachedImageFile = (url: string): File => {
  const key = getCacheKey(url);
  const extension = url.split(".").pop()?.split("?")[0] || "jpg";
  return new File(CACHE_DIR, `${key}.${extension}`);
};

// Download and cache image
const cacheImage = async (url: string): Promise<string> => {
  try {
    const cachedFile = getCachedImageFile(url);

    // Check if image is already cached
    if (cachedFile.exists) {
      return cachedFile.uri;
    }

    // Create cache directory if it doesn't exist
    if (!CACHE_DIR.exists) {
      await CACHE_DIR.create();
    }

    // Download and cache the image
    const response = await fetch(url);
    if (!response.ok) {
      return url;
    }

    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    await cachedFile.create();
    await cachedFile.write(uint8Array);

    return cachedFile.uri;
  } catch (error) {
    console.warn("Failed to cache image:", error);
    return url;
  }
};

export function ImageAspectRatioView({
  imageSource,
  onDimensionsCalculated,
  placeholderAspectRatio = 3 / 4,
  defaultWidth = 375,
}: ImageAspectRatioViewProps) {
  // State for image dimensions
  const [imageAspectRatio, setImageAspectRatio] = useState<number>(3 / 4); // Default portrait ratio
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [parentWidth, setParentWidth] = useState<number>(0);
  const [cachedUri, setCachedUri] = useState<string | null>(null);

  // Calculate image height based on parent width and aspect ratio
  const calculatedHeight = useMemo(
    () => (parentWidth > 0 ? parentWidth / imageAspectRatio : 0),
    [parentWidth, imageAspectRatio]
  );

  // Calculate placeholder height based on parent width and placeholder aspect ratio
  const placeholderHeight = useMemo(
    () =>
      (parentWidth > 0 ? parentWidth : defaultWidth) / placeholderAspectRatio,
    [parentWidth, placeholderAspectRatio, defaultWidth]
  );

  // Handle parent layout to get width
  const handleLayout = (event: any) => {
    const { width } = event.nativeEvent.layout;
    setParentWidth(width);
  };

  // Get image dimensions and cache image if it's a remote URL
  useEffect(() => {
    let imageUri: string;
    let isRemoteUrl = false;

    // Handle different source types
    if (typeof imageSource === "number") {
      // Asset source (require('./image.png'))
      imageUri = Image.resolveAssetSource(imageSource).uri;
    } else if (
      typeof imageSource === "object" &&
      "uri" in imageSource &&
      imageSource.uri
    ) {
      // URI source ({ uri: 'https://...' })
      imageUri = imageSource.uri;
      isRemoteUrl =
        imageUri.startsWith("http://") || imageUri.startsWith("https://");
    } else {
      console.warn("Unsupported image source type");
      setIsLoaded(true);
      return;
    }

    const loadImage = async () => {
      try {
        // Cache the image if it's a remote URL
        let uriToUse = imageUri;
        if (isRemoteUrl) {
          uriToUse = await cacheImage(imageUri);
          setCachedUri(uriToUse);
        }

        // Get image dimensions
        Image.getSize(
          uriToUse,
          (width, height) => {
            const aspectRatio = width / height;
            setImageAspectRatio(aspectRatio);
            setIsLoaded(true);
            setHasError(false);
          },
          (error) => {
            console.warn("Failed to get image size:", error);
            // Keep default aspect ratio if loading fails
            setIsLoaded(true);
            setHasError(true);
          }
        );
      } catch (error) {
        console.warn("Error loading/caching image:", error);
        setIsLoaded(true);
        setHasError(true);
      }
    };

    loadImage();
  }, [imageSource]);

  // Notify parent about calculated dimensions
  useEffect(() => {
    if (onDimensionsCalculated) {
      onDimensionsCalculated(calculatedHeight, imageAspectRatio);
    }
  }, [calculatedHeight, imageAspectRatio, onDimensionsCalculated]);

  const imageStyle: ImageStyle = useMemo(
    () => ({
      width: "100%",
      height: calculatedHeight > 0 ? calculatedHeight : placeholderHeight,
      opacity: isLoaded ? 1 : 0.7, // Slight fade until loaded
    }),
    [calculatedHeight, placeholderHeight, isLoaded]
  );

  // Determine the image source to use (cached URI if available, otherwise original)
  const finalImageSource = useMemo(() => {
    if (cachedUri) {
      return { uri: cachedUri };
    }
    return imageSource;
  }, [cachedUri, imageSource]);

  if (isLoaded && !hasError)
    return (
      <View style={{ width: "100%" }} onLayout={handleLayout}>
        {!hasError && (
          <Image
            key={
              typeof imageSource === "object" && "uri" in imageSource
                ? imageSource.uri
                : undefined
            }
            source={finalImageSource}
            style={imageStyle}
            resizeMode="contain"
            onLoad={() => setIsLoaded(true)}
            onError={(error) => {
              console.warn("Image failed to load:", error);
              setIsLoaded(true);
              setHasError(true);
            }}
          />
        )}
      </View>
    );

  return (
    <View
      style={{
        width: "100%",
        height: placeholderHeight,
      }}
      className="bg-muted items-center justify-center"
    >
      <ThemedText className="text-muted-foreground">
        {hasError ? "Failed to load image" : "Loading..."}
      </ThemedText>
    </View>
  );
}

export default ImageAspectRatioView;
