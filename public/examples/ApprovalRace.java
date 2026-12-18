import java.util.HashSet;
import java.util.List;
import java.util.Set;

// Java 17   java ApprovalRace.java
// 단일 예매의 사건 순서를 바꾸는 모형이다
// 외부 결제망이나 실제 데이터베이스에는 연결하지 않는다
public class ApprovalRace {
    static final String ATTEMPT = "booking-7-attempt-1";
    static final int DEADLINE = 10;
    enum Seat { HELD, ISSUED, EXPIRED }
    enum Payment { UNKNOWN, APPROVED, CANCEL_PENDING, CANCELED }
    enum Event { EXPIRY_JOB, APPROVAL_CALLBACK, LOOKUP_APPROVED }

    // 두 승인처는 같은 키를 받아도 서로의 처리 기록을 볼 수 없다
    static class Provider {
        final Set<String> approvals = new HashSet<>();
        final Set<String> voids = new HashSet<>();
        void approve(String key) { approvals.add(key); }
        void cancel(String key) {
            require(approvals.contains(key));
            voids.add(key);
        }
    }

    static class Booking {
        Seat seat = Seat.HELD;
        Payment payment = Payment.UNKNOWN;
        int tickets;
        int cancelJobs;

        // 예매 서버가 자신의 시계로 만료와 발권 중 하나를 결정한다고 가정한다
        void apply(Event event, int now) {
            if (seat == Seat.HELD && now >= DEADLINE) seat = Seat.EXPIRED;
            if (event == Event.EXPIRY_JOB || payment != Payment.UNKNOWN) return;
            if (seat == Seat.HELD) {
                seat = Seat.ISSUED;
                tickets++;
                payment = Payment.APPROVED;
            } else {
                payment = Payment.CANCEL_PENDING;
                cancelJobs++;
            }
        }

        void sendCancel(Provider provider, boolean replyArrived) {
            if (payment != Payment.CANCEL_PENDING) return;
            provider.cancel(ATTEMPT);
            if (replyArrived) payment = Payment.CANCELED;
        }
    }

    static void require(boolean ok) {
        if (!ok) throw new AssertionError();
    }

    public static void main(String[] args) {
        Provider primary = new Provider();
        Provider standby = new Provider();
        primary.approve(ATTEMPT); // 승인 뒤 응답만 유실
        primary.approve(ATTEMPT); // 이 모형에서 같은 승인처는 키를 기억한다
        require(primary.approvals.size() == 1);
        standby.approve(ATTEMPT);
        require(primary.approvals.size() + standby.approvals.size() == 2);
        System.out.println("경로를 바꾸면 같은 키에도 승인 2건");

        Booking early = new Booking();
        early.apply(Event.LOOKUP_APPROVED, 9);
        early.apply(Event.EXPIRY_JOB, 10);
        early.apply(Event.APPROVAL_CALLBACK, 11);
        require(early.seat == Seat.ISSUED && early.tickets == 1 && early.cancelJobs == 0);

        Booking unknown = new Booking();
        unknown.apply(Event.EXPIRY_JOB, 11);
        require(unknown.payment == Payment.UNKNOWN && unknown.cancelJobs == 0);

        int tested = 0;
        for (Event first : Event.values()) {
            for (Event second : Event.values()) {
                for (Event third : Event.values()) {
                    if (first == second || first == third || second == third) continue;
                    Provider provider = new Provider();
                    provider.approve(ATTEMPT);
                    Booking b = new Booking();
                    int now = DEADLINE;
                    for (Event event : List.of(first, second, third)) b.apply(event, now++);
                    require(b.seat == Seat.EXPIRED && b.tickets == 0 && b.cancelJobs == 1);
                    b.sendCancel(provider, false); // 취소 응답도 유실
                    require(b.payment == Payment.CANCEL_PENDING);
                    b.apply(Event.APPROVAL_CALLBACK, now);
                    b.sendCancel(provider, true);  // 같은 승인처가 동일 취소를 식별한다는 가정
                    b.apply(Event.APPROVAL_CALLBACK, now + 1);
                    require(provider.voids.size() == 1 && b.payment == Payment.CANCELED);
                    require(b.cancelJobs == 1 && b.tickets == 0);
                    tested++;
                }
            }
        }
        require(tested == 6);
        System.out.println("만료 시각 이후 " + tested + "가지 순서 모두 발권 0건 취소 작업 1건");
    }
}
