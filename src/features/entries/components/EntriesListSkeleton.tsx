// エントリ一覧のスケルトン(Suspense fallback)
import { Skeleton, Stack } from '@mui/material';

export function EntriesListSkeleton() {
  return (
    <Stack spacing={1}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} variant="rectangular" height={72} />
      ))}
    </Stack>
  );
}
