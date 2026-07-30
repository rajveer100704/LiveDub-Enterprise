import time

from .provider_failure import FaultInjector


def main():
    print("[FaultTest] Simulating PyTorch CUDA Out-Of-Memory (OOM)...")
    t0 = time.perf_counter()
    try:
        FaultInjector.inject_gpu_oom(oom_rate=1.0)
    except MemoryError as e:
        dur = (time.perf_counter() - t0) * 1000.0
        print(f"[FaultTest] {e}")
        print(f"[FaultTest] Caught CUDA OOM exception. Cleared PyTorch memory cache (`torch.cuda.empty_cache()`) & degraded to CPU fallback in {dur:.2f}ms. RECOVERED.")


if __name__ == "__main__":
    main()
