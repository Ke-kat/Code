import React, { useState, useRef } from 'react'

function SuggestionResult({ result, description }) {
  if (!result) return null
  return (
    <section id="result" className="result" role="status" aria-live="polite" aria-atomic="true" tabIndex={-1}>
      <h2>Suggested account</h2>
      <p>
        <span className="account-code">{result.accountCode}</span>
        <span className="account-name">{result.accountName}</span>
      </p>
      {description && (
        <p>
          <strong>Expense:</strong> {description}
        </p>
      )}
      {result.tags && (
        <p>
          {result.tags.map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </p>
      )}
      {result.explanation && <p style={{ marginTop: 8 }}>{result.explanation.join(' ')}</p>}
      {result.rules && (
        <>
          <p style={{ marginTop: 8 }}><strong>Rules applied:</strong></p>
          <ul className="rules-list">
            {result.rules.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

export default function App() {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [baseCategory, setBaseCategory] = useState('')
  const [recurring, setRecurring] = useState('oneoff')
  const [isMedical, setIsMedical] = useState(false)
  const [isFsaEligible, setIsFsaEligible] = useState(false)
  const [isPet, setIsPet] = useState(false)
  const [isSelfCare, setIsSelfCare] = useState(false)
  const [isTrip, setIsTrip] = useState(false)
  const [result, setResult] = useState(null)
  const resultRef = useRef(null)

  function suggestAccount(values) {
    const { description, baseCategory, recurring, isMedical, isFsaEligible, isPet, isSelfCare, isTrip } = values
    let accountCode = ''
    let accountName = ''
    let explanation = []
    let tags = []
    let rules = []

    const isClearlyFun = baseCategory === 'lifestyle' || (!isMedical && isSelfCare && !isFsaEligible)

    if (isTrip || baseCategory === 'travel') {
      accountCode = 'Travel Savings'
      accountName = 'Savings (Travel Fund)'
      explanation.push('Part of a trip — use the Travel Fund, not daily checking.')
      tags.push('Travel')
      rules.push('Travel expenses are paid from the Travel Fund.')
    } else if (baseCategory === 'investing') {
      accountCode = 'Brokerage'
      accountName = 'Brokerage (Investing)'
      explanation.push('Marked as investing — allocate to Brokerage.')
      tags.push('Investing')
      rules.push('Investing transactions go to Brokerage.')
    } else if (isMedical && isFsaEligible && recurring !== 'monthly' && !isClearlyFun) {
      accountCode = 'Checking E'
      accountName = 'Maintenance + Irregular'
      explanation.push('FSA-eligible, irregular medical — use Checking E per your rule.')
      tags.push('Medical', 'FSA')
      rules.push('FSA reimbursable, not monthly, and not purely fun -> Checking E.')
    } else if (isMedical && isFsaEligible && recurring === 'monthly') {
      accountCode = 'Checking B'
      accountName = 'Subscriptions + Annual Fees'
      explanation.push('Monthly FSA-eligible cost behaves like a subscription — use Checking B.')
      tags.push('Medical', 'FSA', 'Monthly')
      rules.push('Monthly, predictable FSA costs -> Checking B.')
    } else if (isMedical && !isFsaEligible) {
      accountCode = 'Checking E'
      accountName = 'Maintenance + Irregular'
      explanation.push('Medical but not FSA -> Checking E.')
      tags.push('Medical')
      rules.push('Non-FSA medical -> Checking E.')
    } else if (isPet && recurring === 'monthly') {
      accountCode = 'Checking B'
      accountName = 'Subscriptions + Annual Fees'
      explanation.push('Monthly pet costs treated like subscriptions -> Checking B.')
      tags.push('Pet', 'Monthly')
      rules.push('Recurring pet costs -> Checking B.')
    } else if (isPet) {
      accountCode = 'Checking E'
      accountName = 'Maintenance + Irregular'
      explanation.push('Irregular pet cost -> Checking E.')
      tags.push('Pet')
      rules.push('Irregular pet costs -> Checking E.')
    } else if (baseCategory === 'bill') {
      accountCode = 'Checking A'
      accountName = 'Core Bills'
      explanation.push('Core household bill -> Checking A.')
      tags.push('Bill')
      rules.push('Fixed essential obligations -> Checking A.')
    } else if (baseCategory === 'subscription' || recurring === 'monthly' || recurring === 'annual') {
      accountCode = 'Checking B'
      accountName = 'Subscriptions + Annual Fees'
      explanation.push('Recurring charge -> Checking B.')
      tags.push('Recurring')
      rules.push('Predictable monthly/annual charges -> Checking B.')
    } else if (baseCategory === 'household') {
      accountCode = 'Checking C'
      accountName = 'Household Supply'
      explanation.push('Groceries/gas/household basics -> Checking C.')
      tags.push('Household')
      rules.push('Household supplies -> Checking C.')
    } else if (baseCategory === 'lifestyle' || isSelfCare) {
      accountCode = 'Checking D'
      accountName = 'Lifestyle'
      explanation.push('Lifestyle/self-care -> Checking D.')
      tags.push('Lifestyle')
      rules.push('Fun and non-FSA self-care -> Checking D.')
    } else if (baseCategory === 'maintenance') {
      accountCode = 'Checking E'
      accountName = 'Maintenance + Irregular'
      explanation.push('Maintenance/repairs -> Checking E.')
      tags.push('Maintenance')
      rules.push('Maintenance/repairs -> Checking E.')
    } else {
      accountCode = 'Checking E'
      accountName = 'Maintenance + Irregular'
      explanation.push('Fallback: treat as irregular -> Checking E.')
      tags.push('Fallback')
      rules.push('When unsure, use Checking E as a catch-all.')
    }

    return { accountCode, accountName, explanation, tags, rules }
  }

  function onSubmit(e) {
    e.preventDefault()
    const values = { description, baseCategory, recurring, isMedical, isFsaEligible, isPet, isSelfCare, isTrip }
    const decision = suggestAccount(values)
    setResult(decision)
    // focus result for screen readers
    setTimeout(() => {
      if (resultRef.current) resultRef.current.focus()
    }, 50)
  }

  function onClear() {
    setDescription('')
    setAmount('')
    setBaseCategory('')
    setRecurring('oneoff')
    setIsMedical(false)
    setIsFsaEligible(false)
    setIsPet(false)
    setIsSelfCare(false)
    setIsTrip(false)
    setResult(null)
    document.getElementById('description')?.focus()
  }

  return (
    <div className="app" role="application" aria-labelledby="title">
      <header>
        <h1 id="title">Ke's Account Chooser</h1>
        <p className="lead">Quickly decide which account to use: Checking A–E, Travel, HYSA, or Brokerage.</p>
      </header>

      <main>
        <form id="selectorForm" className="grid" aria-describedby="helper" onSubmit={onSubmit}>
          <p id="helper" className="full" style={{ margin: 0, color: 'var(--muted)' }}>Fill in what you know — description, amount, and frequency help refine the suggestion.</p>

          <div className="full">
            <label htmlFor="description">Expense description</label>
            <input id="description" name="description" type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Oil change, Chewy autoship, girls night" autoComplete="off" />
          </div>

          <div>
            <label htmlFor="amount">Amount (optional)</label>
            <input id="amount" name="amount" type="number" inputMode="decimal" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" aria-label="Amount in dollars" />
          </div>

          <div>
            <label htmlFor="baseCategory">Main type of expense</label>
            <select id="baseCategory" name="baseCategory" value={baseCategory} onChange={(e) => setBaseCategory(e.target.value)} aria-label="Main category">
              <option value="">Select one</option>
              <option value="bill">Bill (mortgage, utilities, loan)</option>
              <option value="subscription">Subscription / membership</option>
              <option value="household">Household (groceries, gas)</option>
              <option value="lifestyle">Lifestyle / personal</option>
              <option value="maintenance">Maintenance / repair</option>
              <option value="medical">Medical / health</option>
              <option value="pet">Pet expense</option>
              <option value="travel">Travel cost</option>
              <option value="investing">Investing</option>
              <option value="other">Other / not sure</option>
            </select>
          </div>

          <div>
            <label htmlFor="recurring">How often does this happen?</label>
            <select id="recurring" name="recurring" value={recurring} onChange={(e) => setRecurring(e.target.value)}>
              <option value="oneoff">One time / irregular</option>
              <option value="monthly">Monthly</option>
              <option value="annual">Once a year or less</option>
            </select>
          </div>

          <fieldset className="full" style={{ border: 'none', padding: 0, marginTop: 6 }}>
            <legend style={{ fontWeight: 600, marginBottom: 8 }}>Medical / FSA</legend>
            <div className="checkbox-group">
              <label htmlFor="isMedical"><input id="isMedical" type="checkbox" checked={isMedical} onChange={(e) => setIsMedical(e.target.checked)} /> Medical / wellness</label>
              <label htmlFor="isFsaEligible"><input id="isFsaEligible" type="checkbox" checked={isFsaEligible} onChange={(e) => setIsFsaEligible(e.target.checked)} /> FSA reimbursable</label>
            </div>
          </fieldset>

          <fieldset className="full" style={{ border: 'none', padding: 0, marginTop: 10 }}>
            <legend style={{ fontWeight: 600, marginBottom: 8 }}>Extras</legend>
            <div className="checkbox-group">
              <label htmlFor="isPet"><input id="isPet" type="checkbox" checked={isPet} onChange={(e) => setIsPet(e.target.checked)} /> Pet related</label>
              <label htmlFor="isSelfCare"><input id="isSelfCare" type="checkbox" checked={isSelfCare} onChange={(e) => setIsSelfCare(e.target.checked)} /> Self care</label>
              <label htmlFor="isTrip"><input id="isTrip" type="checkbox" checked={isTrip} onChange={(e) => setIsTrip(e.target.checked)} /> Part of a trip</label>
            </div>
          </fieldset>

          <div className="full" style={{ marginTop: 10 }}>
            <div className="actions">
              <button id="suggestBtn" type="submit">Suggest account</button>
              <button id="clearBtn" type="button" className="secondary" onClick={onClear}>Clear</button>
            </div>
          </div>
        </form>

        <div ref={resultRef}>
          <SuggestionResult result={result} description={description} />
        </div>
      </main>
    </div>
  )
}
