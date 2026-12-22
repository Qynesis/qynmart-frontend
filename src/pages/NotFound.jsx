import { Button, Empty } from '../components/ui'

export default function NotFound() {
  return (
    <div className="page">
      <Empty title="This page isn't here" text="The product or shop may have been taken down, or the address has a typo." action={<Button to="/">Go to the home page</Button>} />
    </div>
  )
}
