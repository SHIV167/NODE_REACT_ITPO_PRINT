import EmployeeFormClient from './EmployeeFormClient';

export default function EditEmployeePage({ params }) {
  return <EmployeeFormClient employeeId={params.id} />;
}
