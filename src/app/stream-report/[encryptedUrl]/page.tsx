import { getStreamReport } from "@/app/action";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import TableTransactions from "@/components/table-transactions";
import { format, parse } from "date-fns";
import { formatCurrency } from "@/lib/utils";

export default async function StreamReportPage(props: {
  params: Promise<{ encryptedUrl: string }>;
}) {
  const params = await props.params;
  const { encryptedUrl } = params;

  const response = await getStreamReport(encryptedUrl);

  if (!response.success) {
    notFound();
  }

  const { data } = response;
  const {
    date,
    user,
    account,
    total_amount,
    transactions: transactionData,
  } = data;
  // The API sends the reported month as "yyyy-MM". Parse it as a local date:
  // new Date("2026-12") is UTC midnight and shows November west of UTC.
  // Older API versions sent a full timestamp, which new Date() still handles.
  const reportMonth = /^\d{4}-\d{2}$/.test(date)
    ? parse(date, "yyyy-MM", new Date())
    : new Date(date);
  const monthLabel = format(reportMonth, "MMMM yyyy");

  return (
    <div className="container">
      <div className="mt-4">
        <div className="my-5">
          <h1 className="text-2xl font-semibold mb-4">Transactions Report</h1>
          <p>{monthLabel}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-8">
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold mb-3">User Detail</h3>
              <p className="text-sm">Name: {user?.name}</p>
              <p className="text-sm">Email: {user?.email}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold mb-3">Account Detail</h3>
              <p className="text-sm">Name: {account?.name}</p>
              <p className="text-sm">Description: {account?.description}</p>
              <p className="text-sm">
                Balance at end of {monthLabel}:{" "}
                {formatCurrency(total_amount?.balance_end ?? 0)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold mb-3">Total Amount</h3>
              <p className="text-sm">
                Expense: {formatCurrency(total_amount?.expense)}
              </p>
              <p className="text-sm">
                Income: {formatCurrency(total_amount?.income)}
              </p>
              <p className="text-sm font-medium">
                Total: {formatCurrency(total_amount?.total)}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="my-5">
          <TableTransactions transactionData={transactionData} />
        </div>
      </div>
    </div>
  );
}
