import { useEffect, useState } from "react";
import { loadPhoto } from "../lib/photos";

type PhotoState = {
  url: string | null;
  loading: boolean;
  missing: boolean;
};

export function usePhoto(photoId?: string) {
  const [state, setState] = useState<PhotoState>({ url: null, loading: !!photoId, missing: false });

  useEffect(() => {
    if (!photoId) {
      setState({ url: null, loading: false, missing: false });
      return;
    }

    let active = true;
    let url: string | null = null;
    setState({ url: null, loading: true, missing: false });

    loadPhoto(photoId)
      .then((blob) => {
        if (!active) return;
        if (blob) {
          url = URL.createObjectURL(blob);
          setState({ url, loading: false, missing: false });
        } else {
          setState({ url: null, loading: false, missing: true });
        }
      })
      .catch(() => {
        if (active) setState({ url: null, loading: false, missing: true });
      });

    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [photoId]);

  return state;
}
