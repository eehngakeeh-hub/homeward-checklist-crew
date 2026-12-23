import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { EMPTY_STATE, type MoveState } from "./moving";

const KEY = "geuphaedo-v1";
const PHOTO_KEY = "geuphaedo-photos-v1";

export interface Photo {
  u: string;
  d: string;
}
export type Photos = Record<string, Photo[]>;

interface Store {
  s: MoveState;
  photos: Photos;
  ready: boolean;
  update: (fn: (prev: MoveState) => MoveState) => void;
  /** 저장에 성공하면 true, 저장 공간이 모자라면 false */
  setPhotos: (next: Photos) => boolean;
}

const Ctx = createContext<Store | null>(null);

export function MoveProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<MoveState>(EMPTY_STATE);
  const [photos, setP] = useState<Photos>({});
  const [ready, setReady] = useState(false);
  const photosRef = useRef<Photos>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS({ ...EMPTY_STATE, ...(JSON.parse(raw) as Partial<MoveState>) });
      const p = localStorage.getItem(PHOTO_KEY);
      if (p) {
        photosRef.current = JSON.parse(p) as Photos;
        setP(photosRef.current);
      }
    } catch {
      // 저장된 내용을 읽지 못하면 빈 상태로 시작
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      // 저장 공간이 없으면 이번 화면에서만 유지
    }
  }, [s, ready]);

  const update = useCallback((fn: (prev: MoveState) => MoveState) => setS(fn), []);

  const setPhotos = useCallback((next: Photos) => {
    photosRef.current = next;
    setP(next);
    try {
      localStorage.setItem(PHOTO_KEY, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = useMemo(
    () => ({ s, photos, ready, update, setPhotos }),
    [s, photos, ready, update, setPhotos],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useMove(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("MoveProvider가 필요해요");
  return v;
}
