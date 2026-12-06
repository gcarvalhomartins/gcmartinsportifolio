import { DemoPanel } from '@/shared/ui'
import { CasePanel } from './CasePanel'
import { FitPhone } from './FitPhone'
import { AwpyApp } from './Screens'

/** Demo do Awpy: celular com 3 telas (Entrar, Início, Cupons) + painel do case. */
export default function Demo() {
  return (
    <DemoPanel>
      <div className="grid items-start gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
        <FitPhone>
          <AwpyApp />
        </FitPhone>
        <CasePanel />
      </div>
    </DemoPanel>
  )
}
