import { AlertIcon } from "./Icons";
import { secondaryButtonClass } from "./formStyles";

export function TaskListLoading() {
  return (
    <div role="status" className="divide-y divide-gray-100">
      <span className="sr-only">Đang tải danh sách task…</span>
      {[0, 1, 2].map((i) => (
        <div key={i} aria-hidden="true" className="flex flex-col gap-3 px-4 py-4 sm:px-5">
          <div className="h-4 w-3/4 animate-pulse rounded-full bg-gray-100" />
          <div className="flex gap-3">
            <div className="h-3 w-24 animate-pulse rounded-full bg-gray-100" />
            <div className="h-3 w-16 animate-pulse rounded-full bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TaskListError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 px-6 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-danger-bg text-danger">
        <AlertIcon className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-gray-900">Không tải được danh sách</p>
        <p className="text-small text-gray-500">{message} – kiểm tra server hoặc mạng rồi thử lại.</p>
      </div>
      <button type="button" onClick={onRetry} className={secondaryButtonClass}>
        Thử lại
      </button>
    </div>
  );
}

export function TaskListEmpty({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-12 text-center">
      {filtered ? (
        <>
          <p className="font-semibold text-gray-900">Không có task nào khớp bộ lọc.</p>
          <p className="text-small text-gray-500">Thử chọn người làm hoặc trạng thái khác.</p>
        </>
      ) : (
        <>
          <p className="font-semibold text-gray-900">Chưa có task nào.</p>
          <p className="text-small text-gray-500">
            Nhập tên task vào ô Title phía trên để giao việc đầu tiên.
          </p>
        </>
      )}
    </div>
  );
}
